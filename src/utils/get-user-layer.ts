import { after } from "next/server";
import { createHash } from "node:crypto";
import { isBot, isFacebookOrInstagramBrowser, pontuacaoInApp } from './browser-detector';
import { isSuspiciousIP } from './is-suspicious-IP';
import { registrarVisita } from './gravar-evento';
import { enviarCompraMeta } from './meta-capi';

type GetUserLayerProps = {
  cks: any;
  hdrs: Headers;
};

export async function getUserLayer({ cks, hdrs }: GetUserLayerProps): Promise<number> {
  const userAgent = hdrs.get('User-Agent') || '';
  const userLanguage = hdrs.get('Accept-Language')?.toLowerCase() || '';
  const ip = hdrs.get('x-real-ip') || hdrs.get('x-forwarded-for') || '';
  const url = hdrs.get('x-url') || '';
  const host = hdrs.get('x-host') || '';

  // ---------------------------------------------------------------------------
  // Contexto do visitante, anexado a TODA decisão do cloaker.
  //
  // Sem isto, o log dizia só o motivo ("sem cookie") e não dava para saber de
  // quem — nem se três bloqueios eram três pessoas perdidas ou a mesma visita
  // repetida. Com o contexto dá para cruzar com a sessão do Clarity e descobrir
  // se é lead real sendo barrado (dinheiro saindo) ou robô (funcionando).
  //
  // A URL entra inteira de propósito: é ela que mostra se o acesso chegou com
  // o ?xcat= ou sem, que é a causa mais comum de white indevida.
  // ---------------------------------------------------------------------------
  const pais = hdrs.get('x-vercel-ip-country') || '?';
  const temXcat = /[?&](xcat|cat)=/i.test(url) ? 'sim' : 'nao';
  // O mesmo código aparece como etiqueta "visita" na sessão do Clarity —
  // buscar por ele aqui devolve todas as páginas por onde a pessoa passou.
  const visita = hdrs.get('x-visita-id') || '?';

  // Resultado explícito do teste in-app. Sem isto era impossível saber pelo log
  // se o visitante estava no app: os marcadores da Meta ([FBAN/...], [FB_IAB/...])
  // ficam no FIM do User-Agent e o corte de caracteres os escondia.
  //   inapp=forte  -> User-Agent ou X-Requested-With da Meta: está no app mesmo
  //   inapp=fraco  -> entrou somando referer + fbclid; provavelmente Safari/Chrome
  //   inapp=nao    -> nenhum sinal
  const { pontos, forte } = pontuacaoInApp(hdrs, url);
  const inapp = forte ? 'forte' : pontos > 0 ? `fraco(${pontos})` : 'nao';

  const ctx =
    `visita=${visita} | ip=${ip || '?'} | pais=${pais} | idioma=${userLanguage || '?'} | ` +
    `inapp=${inapp} | xcat_na_url=${temXcat} | url=${url || '?'} | ua=${userAgent.slice(0, 110) || '?'}`;

  const localParam = hdrs.get('x-local-param') === 'true';

  // Impressão digital para reconciliar etiquetas duplicadas. A etiqueta `visita`
  // duplica em ~10% das primeiras visitas por corrida entre duas requisições
  // simultâneas — não é bug de cookie, o `proxy.ts` grava certo nos dois
  // caminhos. NÃO usar como chave de lead: o tráfego é móvel e passa por CGNAT
  // de operadora, então IP igual não significa pessoa igual.
  const impressao = createHash("sha256")
    .update(`${ip}|${userAgent}`)
    .digest("hex")
    .slice(0, 16);

  // Registra a visita para o dashboard. Roda DEPOIS da resposta ir para o
  // visitante — latência zero, e banco fora do ar não afeta o funil.
  const registrar = (camada: number) => {
    const entrada = {
      url,
      camada,
      leadId: visita,
      impressao,
      ip: ip || null,
      pais: pais === "?" ? null : pais,
      teste: localParam,
      agora: new Date(),
    };

    try {
      after(() => registrarVisita(entrada));
    } catch {
      // `after()` fora de contexto de requisição (ex.: teste local) — ignorar
    }

    // Ponte temporária enquanto a Digistore não reporta à Meta. Fica inerte sem
    // META_PIXEL_ID e META_CAPI_TOKEN, e cuida do próprio `after()` e dos
    // próprios erros — nada aqui pode afetar a página.
    enviarCompraMeta(entrada, {
      userAgent,
      trackingParams: cks.get('tracking_params')?.value,
    });
  };

  // 1. Verificar parâmetro de teste local bypass
  if (localParam) {
    console.log(`[Cloaker] BLACK: Bypass de teste local ativado. | ${ctx}`);
    registrar(3);
    return 3;
  }

  // 2. Filtro de Bots e Crawlers (Layer 1 - White)
  if (isBot(userAgent)) {
    console.log(`[Cloaker] WHITE: Bot/Crawler detectado. | ${ctx}`);
    registrar(1);
    return 1;
  }

  // 3. Filtro de Autorização/Cookie (Layer 1 - White)
  // O cookie xcat_valid é gerado ao passar pela URL limpa do middleware com a chave correta
  const catCookie = cks.get('xcat_valid');
  if (!catCookie) {
    console.log(`[Cloaker] WHITE: Sem cookie de autorização (xcat_valid). | ${ctx}`);
    registrar(1);
    return 1;
  }

  // 4. Filtro de Dispositivo (Layer 2 - Gray)
  // Como é campanha de Meta Ads para público mobile, bloqueamos tráfego Desktop
  const isMobile = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());
  if (!isMobile) {
    console.log(`[Cloaker] GRAY: Acesso desktop bloqueado. | ${ctx}`);
    registrar(2);
    return 2;
  }

  // 5. Filtro de Idioma (Layer 2 - Gray)
  // Bloqueia se o idioma começar com "pt" (pt, pt-BR, pt-PT)
  const hasPtLanguage = userLanguage.startsWith('pt');
  if (userLanguage && hasPtLanguage) {
    console.log(`[Cloaker] GRAY: Idioma bloqueado (Portugues). | ${ctx}`);
    registrar(2);
    return 2;
  }

  // 6. Filtro de País (Layer 2 - Gray)
  // Bloqueia se o país for BR, RU, KP ou IR (conforme instagram_rewards)
  const blockedCountryList = ['BR', 'RU', 'KP', 'IR'];
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1') || host.includes('::1');
  const country = hdrs.get('x-vercel-ip-country')?.toUpperCase() || (isLocal ? 'US' : ''); // Local simula 'US' para testes
  if (country && blockedCountryList.includes(country)) {
    console.log(`[Cloaker] GRAY: Pais bloqueado (${country}). | ${ctx}`);
    registrar(2);
    return 2;
  }

  // 7. Filtro de Origem (Facebook/Instagram in-app) (Layer 2 - Gray)
  //
  // Vale SÓ NA PORTA DE ENTRADA — a primeira página que o anúncio abre.
  // Todo passo seguinte do funil é isento.
  //
  // Por que os passos seguintes ficam de fora:
  //
  //  a) UPSELL e THANKYOU: só se chega lá depois de comprar, ou seja é cliente
  //     real. Se o comprador voltasse do checkout fora do navegador do app
  //     (aba externa, app de banco, Apple Pay), o filtro o mandaria para a
  //     white e ele não veria mais nenhuma oferta.
  //
  //  b) VSL de funil com pressel (/mason/vsl, /agnel/vsl): a entrada desses
  //     funis é a PRESSEL; a VSL é o passo 2, alcançado por clique interno.
  //     Sem esta isenção acontecia o pior cenário possível, observado em
  //     produção (visita=284v4b1p, 31/07 23:39): o visitante passava na
  //     pressel e era BARRADO 11 segundos depois na VSL. Motivo: o referer da
  //     Meta vale +1 ponto e some na navegação interna, derrubando a
  //     pontuação de 2 para 1. Pagava-se o clique, entregava-se a pressel e
  //     travava-se a pessoa no passo seguinte.
  //     (Obs.: /sacred NÃO entra aqui — lá a VSL É a porta de entrada.)
  //
  // Ver docs/cloaker.md.
  let pathname = '';
  try {
    pathname = new URL(url).pathname.toLowerCase();
  } catch {
    pathname = '';
  }
  const isPosCompra = /\/upsell|\/thankyou|\/up[1-5]\b|\/obrigado/.test(pathname);
  // VSL alcançada a partir de uma pressel ou de um quiz (passo 2), não porta
  // de entrada. Incluir o caminho quando essa página existir. Sem isto, o
  // referer da Meta some na navegação interna e o filtro 7 barra quem já entrou.
  const vslInterna = new Set<string>();
  const isVslInterna = vslInterna.has(pathname.replace(/\/+$/, ""));
  // Back-redirect: só se chega por ele pelo botão voltar de DENTRO da VSL, ou
  // seja, a pessoa já passou pelos filtros segundos antes. Aplicar o filtro 7
  // aqui repetiria o bug do 284v4b1p — o referer da Meta some na navegação
  // interna e quem entrou seria barrado no passo seguinte.
  const isBackRedirect = /\/back-redirect/.test(pathname);
  const isPassoSeguinte = isPosCompra || isVslInterna || isBackRedirect;

  // 🟡 EM OBSERVAÇÃO desde 14/08/2026 — NÃO bloqueia, só registra.
  //
  // Por que saiu do ar, com o que foi medido:
  //
  //   - No /sacred, 06/08: 6 visitantes pagos barrados em 22h contra 634 que
  //     passaram — 0,94%. Todos com `inapp=fraco(1)`, ou seja o sinal mais
  //     fraco possível: têm o fbclid mas não o referer da Meta.
  //   - No /prayer, 07/08: barrou 2 visitantes no dia, e um deles era o
  //     ÚNICO COMPRADOR da data. Ele viu a white, comprou por ela mesmo assim,
  //     e a venda do dia veio de quem o cloaker mandou embora.
  //
  // O que ele protegia: quem copia a URL do anúncio (com o xcat) e abre num
  // navegador comum de celular. Sem ele, essa pessoa vê a oferta real — o que
  // sobra contra isso é o filtro 3 (cookie xcat) e o 8 (VPN/datacenter).
  //
  // Trocar para `false` volta a bloquear. Antes disso, vale ler o log: a linha
  // de observação diz quantos ele barraria, e cruzando as etiquetas com as
  // compras dá para saber se algum deles comprou.
  const FILTRO_7_APENAS_LOG = true;

  if (!isPassoSeguinte) {
    const isFBIG = isFacebookOrInstagramBrowser(hdrs, url);
    if (!isFBIG) {
      if (FILTRO_7_APENAS_LOG) {
        console.log(`[Cloaker] FILTRO 7 (observação): seria bloqueado — NÃO bloqueado. | ${ctx}`);
      } else {
        console.log(`[Cloaker] GRAY: Nao e navegador interno do Facebook/Instagram. | ${ctx}`);
        registrar(2);
        return 2;
      }
    }
  }

  // 8. Filtro de VPN/Proxy/Datacenter (Layer 2 - Gray)
  //
  // 🟢 BLOQUEANDO DE VERDADE desde 02/08/2026. Passou por modo observação antes.
  //
  // Evidência que justificou ligar (50 avaliações consecutivas de tráfego real,
  // 01:40–02:34 de 02/08, cruzando o veredito do proxycheck com o do cloaker):
  //
  //   48 aprovados -> todos operadora/banda larga americana legítima
  //      (T-Mobile, Charter, Comcast, AT&T, Verizon, Starlink, Hughes,
  //       Cable One, Suddenlink, Frontier). ZERO falso positivo.
  //   2 reprovados -> ambos Amazon AWS, tipo VPN, e ambos estavam entrando
  //      no BLACK porque o filtro ainda era só observação:
  //        02:31 visita=2o5l6b5m ip=15.220.4.29  inapp=forte
  //        02:06 visita=0z5v276b ip=15.181.49.85 inapp=forte
  //
  // O detalhe que decidiu: os dois tinham `inapp=forte`, ou seja, User-Agent da
  // Meta PERFEITAMENTE FORJADO. Nenhum filtro de header (1 a 7) pega isso —
  // só o IP denuncia. Era scraper de nuvem vendo a oferta real.
  //
  // Como voltar para observação, se aparecer falso positivo:
  //   trocar para `true` e conferir nos logs quem estava sendo reprovado.
  //   Sinal de alerta: operadora de celular ou banda larga residencial
  //   aparecendo como reprovada.
  //
  // Só roda na PORTA DE ENTRADA, pelo mesmo motivo do filtro 7: evita a
  // latência da chamada de API nos passos seguintes, não arrisca barrar quem
  // já comprou e — importante — impede que alguém passe na entrada e seja
  // barrado no passo 2, que foi o problema real observado com o filtro 7.
  // Também economiza cota: o IP já foi avaliado na entrada.
  // Sem PROXYCHECK_API_KEY configurada, a checagem devolve false e nada acontece.
  const FILTRO_8_APENAS_LOG = false;

  if (!isPassoSeguinte) {
    const connectionSuspicious = await isSuspiciousIP(ip);
    if (connectionSuspicious) {
      if (FILTRO_8_APENAS_LOG) {
        console.log(`[Cloaker] FILTRO 8 (observação): seria bloqueado — NÃO bloqueado. | ${ctx}`);
      } else {
        console.log(`[Cloaker] GRAY: IP suspeito/VPN/datacenter detectado. | ${ctx}`);
        registrar(2);
        return 2;
      }
    }
  }

  console.log(`[Cloaker] BLACK: Trafego limpo liberado. | ${ctx}`);
  registrar(3);
  return 3;
}
