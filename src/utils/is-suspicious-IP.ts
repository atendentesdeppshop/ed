/**
 * Checagem de reputação de IP — usada pelo filtro 8 do cloaker.
 *
 * Detecta VPN, proxy, Tor e IP de datacenter (AWS, Google Cloud, DigitalOcean,
 * Hetzner, OVH...). Cabeçalho de header é falsificável; IP não é — por isso
 * este filtro é bem mais robusto que os que olham User-Agent.
 *
 * REGRA DE OURO: em qualquer dúvida, LIBERAR (retornar false).
 * Um falso positivo aqui manda um comprador real para a página white e a venda
 * é perdida sem deixar rastro. Por isso: sem chave -> libera; erro de rede ->
 * libera; timeout -> libera.
 *
 * Precisa da variável de ambiente PROXYCHECK_API_KEY (proxycheck.io).
 * Ver docs/cloaker.md.
 */

// Tempo máximo esperando a API. Acima disso, libera e segue a vida — é melhor
// deixar passar um suspeito do que atrasar a página de todo mundo.
const TIMEOUT_MS = 1500;

// Cache em memória por IP. Em serverless cada instância tem a sua, então o
// aproveitamento é parcial — mas já evita repetir a chamada nas várias
// requisições da mesma sessão (front, upsell, thankyou).
const TTL_MS = 10 * 60 * 1000; // 10 minutos
const cache = new Map<string, { suspeito: boolean; expiraEm: number }>();

// Requisições em voo, por IP.
// O Next chama generateMetadata() e a Page() quase ao mesmo tempo, e cada uma
// roda o cloaker — ou seja, 2 checagens simultâneas do MESMO IP a cada visita.
// Sem isto, o cache de resultado não ajuda (a 2ª começa antes da 1ª terminar)
// e o consumo da cota dobra. Guardando a Promise, as duas dividem 1 chamada.
const emVoo = new Map<string, Promise<boolean>>();

// Provedores de nuvem/datacenter. Tráfego humano de anúncio não vem daqui:
// quem chega por esses IPs é scraper, ferramenta de espionagem ou automação.
//
// ⚠️ MESMA REGRA DE OURO do isBot: nada de pedaço de palavra solto.
// "colo" casaria com "Colorado" e "Colombia"; "tim" casaria com a operadora TIM.
// Falso positivo aqui = comprador real mandado para a white = venda perdida.
// Por isso os termos curtos usam borda de palavra (\b).
export const DATACENTER =
  /\b(aws|ovh|vps|colo|colocation|m247)\b|amazon|google cloud|googleusercontent|microsoft|azure|digitalocean|hetzner|linode|vultr|contabo|oracle cloud|alibaba|tencent|scaleway|leaseweb|choopa|datacamp|cloudflare|fastly|akamai|hosting|datacenter|data center|dedicated server|server farm/i;

// Tipos de conexão que o proxycheck classifica como não-residencial.
export const TIPOS_BLOQUEADOS = /vpn|tor|public proxy|web proxy|compromised server|hosting/i;

/**
 * Redes corporativas das próprias plataformas de anúncio.
 *
 * Descoberto em 03/08/2026 com a visita `6h4n081a`: o IP 173.252.95.0 chegou
 * na oferta preta. O proxycheck devolveu `provedor=Facebook, Inc.` com
 * `tipo=Business` — não é hosting nem VPN, então nem o tipo nem o padrão
 * DATACENTER pegavam. O User-Agent era um Chrome genérico de Android, sem
 * marcador de robô, e o filtro 7 deixou passar somando referer + fbclid.
 * Passou pelos oito filtros.
 *
 * A regra que fecha isso: a Meta não vende internet para consumidor. Um IP
 * registrado como rede dela nunca é comprador — é o revisor de anúncio ou o
 * pré-fetch. Mesma lógica para as outras plataformas.
 *
 * ⚠️ Cuidado com o Google: `Google LLC` é a rede corporativa e deve barrar,
 * mas `Google Fiber` é provedor residencial de verdade e precisa passar. Por
 * isso a expressão casa a razão social inteira, não a marca solta.
 *
 * ⚠️ MESMA REGRA DE OURO do DATACENTER, e ela foi violada aqui até 06/08/2026:
 * `x corp` e `snap inc` estavam sem borda de palavra. `IFX Corporation` —
 * operadora latino-americana — casava com `x corp` e era barrada como se fosse
 * a rede do X; `BlueSnap Inc`, processadora de pagamento, casaria com
 * `snap inc`. Encontrado num lead real da Argentina (200.110.149.164).
 */
export const PLATAFORMA_ANUNCIO =
  /facebook|meta platforms|\bgoogle llc\b|bytedance|tiktok|\bsnap inc|\btwitter inc|\bx corp/i;

const PAISES_BLOQUEADOS = ['BR', 'RU', 'KP', 'IR'];

/**
 * Classificação pura, sem rede — é o que os testes exercitam.
 * Recebe o que o proxycheck devolve e diz se o IP é suspeito.
 */
export function classificarIP(info: {
  proxy?: string;
  type?: string;
  provider?: string;
  isocode?: string;
}): { suspeito: boolean; motivo: string } {
  const proxy = String(info.proxy || '').toLowerCase();
  const tipo = String(info.type || '');
  const provedor = String(info.provider || '');
  const pais = String(info.isocode || '').toUpperCase();

  if (proxy === 'yes') {
    return { suspeito: true, motivo: `proxy/VPN (${tipo || 'tipo não informado'})` };
  }
  if (tipo && TIPOS_BLOQUEADOS.test(tipo)) {
    return { suspeito: true, motivo: `tipo de conexão: ${tipo}` };
  }
  if (provedor && PLATAFORMA_ANUNCIO.test(provedor)) {
    return { suspeito: true, motivo: `rede da plataforma de anúncio: ${provedor}` };
  }
  if (provedor && DATACENTER.test(provedor)) {
    return { suspeito: true, motivo: `datacenter: ${provedor}` };
  }
  if (pais && PAISES_BLOQUEADOS.includes(pais)) {
    return { suspeito: true, motivo: `país: ${pais}` };
  }
  return { suspeito: false, motivo: '' };
}

export async function isSuspiciousIP(ip: string): Promise<boolean> {
  // IPs locais/privados: ambiente de desenvolvimento, sempre libera
  if (
    !ip ||
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('192.168.') ||
    ip.startsWith('10.') ||
    ip.startsWith('127.')
  ) {
    return false;
  }

  // 1. Resultado já resolvido e ainda válido
  const emCache = cache.get(ip);
  if (emCache && emCache.expiraEm > Date.now()) {
    return emCache.suspeito;
  }

  const proxyApiKey = process.env.PROXYCHECK_API_KEY;
  if (!proxyApiKey) {
    // Sem chave configurada, a checagem não roda. Libera para não travar vendas.
    return false;
  }

  // 2. Já existe uma consulta deste mesmo IP em andamento? Aproveita ela.
  const jaEmVoo = emVoo.get(ip);
  if (jaEmVoo) return jaEmVoo;

  const promessa = consultar(ip, proxyApiKey);
  emVoo.set(ip, promessa);
  try {
    return await promessa;
  } finally {
    emVoo.delete(ip);
  }
}

async function consultar(ip: string, proxyApiKey: string): Promise<boolean> {
  try {
    // Timeout: sem isso, uma API lenta seguraria o carregamento de toda página.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const resp = await fetch(
      `https://proxycheck.io/v2/${ip}?key=${proxyApiKey}&vpn=1&asn=1`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    const data = await resp.json();
    const info = data?.[ip];
    if (!info) return false;

    const { suspeito, motivo } = classificarIP(info);

    // Registra TODA avaliação, não só as reprovadas.
    // Saber o provedor do tráfego BOM é o que diz se o padrão DATACENTER
    // causaria falso positivo com as operadoras dos compradores reais.
    // Sem isso, "log vazio" e "filtro morto" ficam indistinguíveis.
    console.log(
      `[ProxyCheck] ${suspeito ? 'REPROVADO' : 'ok'} | ip=${ip} | provedor=${info.provider || '?'} | tipo=${info.type || '?'} | pais=${info.isocode || '?'}${suspeito ? ` | motivo=${motivo}` : ''}`
    );

    cache.set(ip, { suspeito, expiraEm: Date.now() + TTL_MS });
    return suspeito;
  } catch (error) {
    // Timeout, rede fora, JSON inválido, cota estourada: LIBERA.
    // Nunca deixar a checagem de IP derrubar venda.
    const msg = error instanceof Error ? error.message : String(error);
    console.error(`[ProxyCheck] Falha ao verificar ${ip} (liberando): ${msg}`);
    return false;
  }
}
