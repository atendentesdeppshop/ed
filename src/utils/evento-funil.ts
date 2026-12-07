/**
 * Transforma uma requisição do funil em eventos para o dashboard.
 *
 * Função PURA de propósito: sem rede, sem banco, sem relógio próprio. Isso é o
 * que permite testar exaustivamente a definição de "lead real" — ver
 * evento-funil.test.ts e a spec em docs/superpowers/specs/.
 */

export type TipoEvento = "viu" | "comprou";

export type EventoFunil = {
  funil: string;
  etapa: string;
  tipo: TipoEvento;
  leadId: string;
  impressao: string;
  ip: string | null;
  pais: string | null;
  valorCents: number | null;
  produto: string | null;
  comprador: string | null;
  cidade: string | null;
  campanha: string | null;
  criativo: string | null;
  posicionamento: string | null;
  teste: boolean;
  dedupKey: string;
};

export type EntradaEvento = {
  url: string;
  camada: number;
  leadId: string;
  impressao: string;
  ip: string | null;
  pais: string | null;
  teste: boolean;
  agora: Date;
};

/**
 * Funis onde a VSL É a porta de entrada, e não existe pressel antes.
 * Quando a entrada for uma pressel e a VSL o passo 2, tire o funil daqui:
 * senão a taxa de passagem pressel→VSL some.
 */
const VSL_NA_ENTRADA = new Set(["principal"]);

/**
 * Nomes de primeiro segmento que são funis. Qualquer outro cai em 'principal'.
 * Este projeto tem um funil só, servido na raiz. Um caminho novo (/quiz, /vsl)
 * continua no principal até entrar nesta lista.
 */
const FUNIS = new Set<string>();

function minutoUTC(d: Date): string {
  return d.toISOString().slice(0, 16); // "2026-08-02T12:34"
}

export function derivarEventos(e: EntradaEvento): EventoFunil[] {
  // Só lead real entra. Bot, crawler, desktop, idioma pt, país bloqueado e
  // VPN já foram barrados pelo cloaker e nunca chegam aqui.
  if (e.camada !== 3) return [];

  let pathname: string;
  let sp: URLSearchParams;
  try {
    const u = new URL(e.url);
    pathname = u.pathname;
    sp = u.searchParams;
  } catch {
    return []; // URL inválida nunca pode derrubar a página
  }

  const segmentos = pathname.split("/").filter(Boolean).map((s) => s.toLowerCase());
  const primeiro = segmentos[0] ?? "";

  const funil = FUNIS.has(primeiro) ? primeiro : "principal";
  const resto = FUNIS.has(primeiro) ? segmentos.slice(1) : segmentos;

  const etapa =
    resto.length > 0 ? resto[0] : VSL_NA_ENTRADA.has(funil) ? "vsl" : "pressel";

  const base = {
    funil,
    leadId: e.leadId,
    impressao: e.impressao,
    ip: e.ip,
    pais: e.pais,
    campanha: sp.get("utm_campaign"),
    criativo: sp.get("utm_content"),
    posicionamento: sp.get("utm_term"),
    teste: e.teste,
  };

  const eventos: EventoFunil[] = [];

  // A Perfect Pay devolve o comprador com status=approved e value na URL. Serve
  // só o rabo de tráfego do mason anterior à migração para a Digistore (06/08).
  // A compra é da oferta ANTERIOR, não da página onde ele caiu — por isso a
  // etapa é 'checkout' e o produto vem do productId, nunca do pathname.
  const valor = sp.get("value");
  if (sp.get("status") === "approved" && valor) {
    const produto = sp.get("productId") || sp.get("urlCampaignCode") || null;
    eventos.push({
      ...base,
      etapa: "checkout",
      tipo: "comprou",
      valorCents: Math.round(parseFloat(valor) * 100),
      produto,
      comprador: sp.get("payerName"),
      cidade: sp.get("city"),
      dedupKey: `${e.leadId}|${funil}|checkout|comprou|${produto ?? "-"}|${minutoUTC(e.agora)}`,
    });
  }

  // A Digistore (sacred, prayer, principal e mason) não usa `status`/`value`. Ela anexa
  // `digistore_upsell_session_id`, cujo sufixo numera a etapa da cadeia:
  // `-1` no primeiro upsell servido, `-2` no segundo, e assim por diante.
  //
  // ⚠️ Só o sufixo `-1` prova compra. O identificador PERSISTE por toda a
  // cadeia — quem recusa um upsell também segue carregando ele. Contar compra
  // em toda página com esse parâmetro multiplicaria a receita do sacred pelo
  // número de upsells da esteira. `-1` marca o momento seguinte à compra do
  // front, e é o único ponto em que a URL é prova de pagamento.
  //
  // A Digistore não manda valor na URL, então `valorCents` fica nulo: o
  // painel conta a compra e deixa a receita explicitamente em branco, em vez
  // de inventar um número.
  const sessaoDigistore = sp.get("digistore_upsell_session_id");
  if (sessaoDigistore && /-1$/.test(sessaoDigistore)) {
    const produto = sp.get("digistore_initial_product_id") || null;
    eventos.push({
      ...base,
      etapa: "checkout",
      tipo: "comprou",
      valorCents: null,
      produto,
      comprador: null,
      cidade: null,
      dedupKey: `${e.leadId}|${funil}|checkout|comprou|${produto ?? "-"}|${minutoUTC(e.agora)}`,
    });
  }

  eventos.push({
    ...base,
    etapa,
    tipo: "viu",
    valorCents: null,
    produto: null,
    comprador: null,
    cidade: null,
    dedupKey: `${e.leadId}|${funil}|${etapa}|viu|-|${minutoUTC(e.agora)}`,
  });

  return eventos;
}
