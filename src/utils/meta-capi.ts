/**
 * Envia a compra do front para a Conversions API da Meta.
 *
 * 🔴 DESLIGADO desde 05/08/2026, quando a Digistore voltou a reportar sozinha.
 *
 * Isto é uma PONTE, usada entre 04 e 05/08/2026: a integração da Digistore com
 * a Meta parou de disparar em 03/08 por volta das 17h, a venda continuava
 * acontecendo e a Meta deixou de saber dela — sem conversão chegando, a
 * otimização da campanha degrada. Funcionou: 15 compras cobertas, confirmadas
 * no log com `events_received: 1`.
 *
 * Para religar, basta recriar `META_CAPI_TOKEN` na Vercel e fazer deploy — o
 * `META_PIXEL_ID` continua lá. Sem as duas, nada é enviado.
 *
 * ⚠️ E ao religar, lembre de desligar depois. Não há como deduplicar contra a
 * Digistore: os identificadores dela são próprios e imprevisíveis, então as
 * duas fontes ligadas juntas contam cada venda duas vezes e a Meta otimiza em
 * cima de um número inflado.
 *
 * Ver docs/superpowers/specs/2026-08-05-capi-meta-compra-front.md
 */
import { after } from "next/server";
import type { EventoFunil, EntradaEvento } from "./evento-funil";
import { derivarEventos } from "./evento-funil";

/**
 * Preço do front, em dólares.
 *
 * Fixo porque a Digistore não manda valor na URL de retorno — só o
 * identificador da sessão. Trocar quando o produto novo tiver preço.
 * Sem META_PIXEL_ID e META_CAPI_TOKEN este número não sai do servidor.
 */
const VALOR_FRONT = 37;
const MOEDA = "USD";

/**
 * Versão da Graph API. A Meta aposenta versões com o tempo; quando esta sair de
 * suporte, o envio passa a responder erro e some do Gerenciador de Eventos.
 * Trocar aqui é a correção — o formato do evento não muda entre versões.
 */
const VERSAO_API = process.env.META_API_VERSION || "v21.0";

export type ContextoMeta = {
  pixelId: string;
  token: string;
  url: string;
  ip: string | null;
  userAgent: string | null;
  /** Identificador do clique no anúncio, salvo na entrada do funil. */
  fbclid: string | null;
  /** Quando o clique chegou, em segundos. Sem ele, cai para a hora do envio. */
  fbclidEm: number | null;
  agora: Date;
};

type DadosUsuario = {
  client_ip_address?: string;
  client_user_agent?: string;
  fbc?: string;
};

export type CargaMeta = {
  data: Array<{
    event_name: "Purchase";
    event_time: number;
    event_id: string;
    action_source: "website";
    event_source_url: string;
    user_data: DadosUsuario;
    custom_data: { value: number; currency: string };
  }>;
};

/**
 * Monta a carga do evento, ou devolve null quando não há compra a reportar.
 *
 * Função PURA: sem rede e sem relógio próprio, para que a decisão de "isto é
 * uma venda" seja testável exaustivamente.
 *
 * A decisão NÃO é tomada aqui — ela vem dos eventos já derivados. Reimplementar
 * a leitura do sufixo `-1` duplicaria a armadilha que o dashboard já resolveu
 * (o identificador persiste por toda a esteira; só o `-1` prova pagamento) e
 * criaria duas verdades que sairiam de sincronia na primeira mudança.
 */
export function montarCompraFront(
  eventos: EventoFunil[],
  ctx: ContextoMeta
): CargaMeta | null {
  if (!ctx.pixelId || !ctx.token) return null; // interruptor desligado

  const compra = eventos.find(
    (e) => e.funil === "principal" && e.etapa === "checkout" && e.tipo === "comprou" && !e.teste
  );
  if (!compra) return null;

  // A sessão da Digistore é estável para aquela compra: recarregar a página de
  // upsell reenviaria o evento com o MESMO id, e a Meta descarta repetição.
  const sessao = new URL(ctx.url).searchParams.get("digistore_upsell_session_id");
  if (!sessao) return null;

  const segundos = Math.floor(ctx.agora.getTime() / 1000);

  const user_data: DadosUsuario = {};
  if (ctx.ip) user_data.client_ip_address = ctx.ip;
  if (ctx.userAgent) user_data.client_user_agent = ctx.userAgent;
  if (ctx.fbclid) {
    // Formato exigido pela Meta: fb.<subdomínios>.<instante do clique>.<fbclid>
    user_data.fbc = `fb.1.${ctx.fbclidEm ?? segundos}.${ctx.fbclid}`;
  }

  return {
    data: [
      {
        event_name: "Purchase",
        event_time: segundos,
        event_id: `ds-${sessao}`,
        action_source: "website",
        event_source_url: ctx.url,
        user_data,
        custom_data: { value: VALOR_FRONT, currency: MOEDA },
      },
    ],
  };
}

/** Lê o fbclid e o instante do clique gravados na entrada do funil. */
export function lerClique(trackingParams: string | undefined): {
  fbclid: string | null;
  fbclidEm: number | null;
} {
  if (!trackingParams) return { fbclid: null, fbclidEm: null };
  const sp = new URLSearchParams(trackingParams);
  const em = Number(sp.get("_em"));
  return {
    fbclid: sp.get("fbclid"),
    fbclidEm: Number.isFinite(em) && em > 0 ? em : null,
  };
}

/**
 * Envia a compra, se houver. Roda dentro de `after()`: depois de a resposta já
 * ter ido para o comprador, então latência zero e Meta fora do ar não afeta a
 * venda.
 *
 * Sem repetição automática de propósito. Diferente do banco, um envio perdido
 * aqui não corrompe contagem, e a Meta tolera evento faltando muito melhor do
 * que tolera evento duplicado.
 */
export function enviarCompraMeta(e: EntradaEvento, ctxParcial: {
  userAgent: string | null;
  trackingParams: string | undefined;
}): void {
  const pixelId = process.env.META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixelId || !token) return; // inerte sem configuração, como o resto do funil

  const { fbclid, fbclidEm } = lerClique(ctxParcial.trackingParams);

  const carga = montarCompraFront(derivarEventos(e), {
    pixelId,
    token,
    url: e.url,
    ip: e.ip,
    userAgent: ctxParcial.userAgent,
    fbclid,
    fbclidEm,
    agora: e.agora,
  });
  if (!carga) return;

  try {
    after(async () => {
      try {
        const r = await fetch(
          `https://graph.facebook.com/${VERSAO_API}/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(carga),
          }
        );
        const corpo = await r.text();
        if (!r.ok) {
          console.log(`[Meta] recusou a conversao: ${r.status} ${corpo.slice(0, 240)}`);
          return;
        }
        console.log(`[Meta] compra enviada | event_id=${carga.data[0].event_id} | ${corpo.slice(0, 160)}`);
      } catch (erro) {
        console.log(`[Meta] falha ao enviar a conversao: ${erro}`);
      }
    });
  } catch {
    // `after()` fora de contexto de requisição (ex.: teste local) — ignorar
  }
}
