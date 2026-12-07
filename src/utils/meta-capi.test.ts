/**
 * Testes da montagem do evento de compra para a Conversions API da Meta.
 *
 * Rodar:  npx tsx src/utils/meta-capi.test.ts
 *
 * A montagem é pura de propósito — sem rede — porque é ela que decide se uma
 * venda vira conversão. Ver docs/superpowers/specs/2026-08-05-capi-meta-compra-front.md
 */
import { montarCompraFront, type ContextoMeta } from "./meta-capi";
import { derivarEventos, type EntradaEvento } from "./evento-funil";

let pass = 0;
let fail = 0;

function ok(nome: string, condicao: boolean, detalhe?: string) {
  if (condicao) {
    pass++;
  } else {
    fail++;
    console.log(`  FALHOU: ${nome}${detalhe ? ` — ${detalhe}` : ""}`);
  }
}

const AGORA = new Date("2026-08-05T12:00:00.000Z");

function entrada(url: string, extra: Partial<EntradaEvento> = {}): EntradaEvento {
  return {
    url,
    camada: 3,
    leadId: "1a2b3c4d",
    impressao: "abcdef0123456789",
    ip: "50.203.146.13",
    pais: "US",
    teste: false,
    agora: AGORA,
    ...extra,
  };
}

function contexto(extra: Partial<ContextoMeta> = {}): ContextoMeta {
  return {
    pixelId: "1138520509347652",
    token: "TOKEN-DE-TESTE",
    url: "", // sempre sobrescrito por montarDe
    ip: "50.203.146.13",
    userAgent: "Mozilla/5.0 (Linux; Android 10; K)",
    fbclid: "IwAR0abc",
    fbclidEm: Math.floor(new Date("2026-08-05T11:00:00.000Z").getTime() / 1000),
    agora: AGORA,
    ...extra,
  };
}

/** Atalho: monta a partir de uma URL de retorno do funil sacred. */
function montarDe(url: string, ctxExtra: Partial<ContextoMeta> = {}, entExtra: Partial<EntradaEvento> = {}) {
  const eventos = derivarEventos(entrada(url, entExtra));
  return montarCompraFront(eventos, { ...contexto(ctxExtra), url });
}

const RETORNO_COMPRA =
  "https://www.sacredkey.site/sacred/upsell-4?digistore_upsell_session_id=abc123-1&digistore_initial_product_id=700316";

console.log("\nMontagem do evento de compra (Meta CAPI)\n");

// --- o sinal de compra -------------------------------------------------------
{
  const carga = montarDe(RETORNO_COMPRA);
  ok("sufixo -1 gera evento", carga !== null);
  ok("nome do evento é Purchase", carga?.data[0].event_name === "Purchase");
}

{
  // O identificador PERSISTE pela cadeia: quem recusa o upsell também carrega
  // ele, com o sufixo do passo. Só o -1 prova pagamento.
  const carga = montarDe(
    "https://www.sacredkey.site/sacred/upsell-1?digistore_upsell_session_id=abc123-2"
  );
  ok("sufixo -2 NÃO gera evento (é passo da esteira, não compra)", carga === null);
}

{
  // A armadilha do dashboard, repetida aqui: -11 termina em "1" mas não em "-1".
  const carga = montarDe(
    "https://www.sacredkey.site/sacred/upsell-1?digistore_upsell_session_id=abc123-11"
  );
  ok("sufixo -11 NÃO é confundido com -1", carga === null);
}

{
  const carga = montarDe("https://www.sacredkey.site/sacred/upsell-4");
  ok("sem o parâmetro da Digistore, não gera evento", carga === null);
}

// --- a compra é detectada onde quer que a esteira a entregue -----------------
{
  // A ordem real medida em 04/08 é front → upsell-4 → upsell-1. Se a esteira
  // for reordenada, o envio não pode parar de funcionar.
  const naQuatro = montarDe(RETORNO_COMPRA);
  const naUm = montarDe(
    "https://www.sacredkey.site/sacred/upsell-1?digistore_upsell_session_id=abc123-1"
  );
  ok("detecta na upsell-4", naQuatro !== null);
  ok("detecta também na upsell-1 (a rota não é a regra)", naUm !== null);
}

// --- o interruptor -----------------------------------------------------------
{
  ok("sem META_PIXEL_ID não monta nada", montarDe(RETORNO_COMPRA, { pixelId: "" }) === null);
  ok("sem META_CAPI_TOKEN não monta nada", montarDe(RETORNO_COMPRA, { token: "" }) === null);
}

// --- tráfego de teste não vira conversão -------------------------------------
{
  const carga = montarDe(RETORNO_COMPRA, {}, { teste: true });
  ok("acesso com bypass de teste não gera evento", carga === null);
}

{
  const carga = montarDe(RETORNO_COMPRA, {}, { camada: 2 });
  ok("camada 2 (white/gray) não gera evento", carga === null);
}

// --- deduplicação ------------------------------------------------------------
{
  const a = montarDe(RETORNO_COMPRA);
  const b = montarDe(RETORNO_COMPRA);
  ok("mesma sessão gera o MESMO event_id (recarga não duplica)",
    a?.data[0].event_id === b?.data[0].event_id,
    `${a?.data[0].event_id} vs ${b?.data[0].event_id}`);

  const outra = montarDe(
    "https://www.sacredkey.site/sacred/upsell-4?digistore_upsell_session_id=xyz999-1"
  );
  ok("sessões diferentes geram event_id diferente",
    a?.data[0].event_id !== outra?.data[0].event_id);
}

// --- identificação do usuário ------------------------------------------------
{
  const carga = montarDe(RETORNO_COMPRA);
  const ud = carga?.data[0].user_data;
  ok("fbc no formato da Meta", ud?.fbc === "fb.1.1785927600.IwAR0abc", ud?.fbc);
  ok("IP vai junto", ud?.client_ip_address === "50.203.146.13");
  ok("User-Agent vai junto", ud?.client_user_agent?.startsWith("Mozilla/5.0") === true);
}

{
  const carga = montarDe(RETORNO_COMPRA, { fbclid: null, fbclidEm: null });
  const ud = carga?.data[0].user_data;
  ok("sem fbclid, o campo fbc é omitido (não vai vazio)", ud !== undefined && !("fbc" in ud));
  ok("mas o evento ainda é enviado, com IP e User-Agent", carga !== null);
}

{
  // Sem o instante gravado, cai para a hora do envio — pior casamento, mas
  // formato válido. Melhor do que descartar a conversão.
  const carga = montarDe(RETORNO_COMPRA, { fbclidEm: null });
  ok("sem o instante do clique, usa a hora do envio",
    carga?.data[0].user_data.fbc === "fb.1.1785931200.IwAR0abc",
    carga?.data[0].user_data.fbc);
}

// --- valor -------------------------------------------------------------------
{
  const carga = montarDe(RETORNO_COMPRA);
  ok("valor do front é 37", carga?.data[0].custom_data.value === 37);
  ok("moeda é USD", carga?.data[0].custom_data.currency === "USD");
}

// --- o resto do envelope -----------------------------------------------------
{
  const carga = montarDe(RETORNO_COMPRA);
  const ev = carga?.data[0];
  ok("action_source é website", ev?.action_source === "website");
  ok("event_time em segundos, não milissegundos",
    ev?.event_time === Math.floor(AGORA.getTime() / 1000));
  ok("event_source_url é a URL de retorno", ev?.event_source_url === RETORNO_COMPRA);
  ok("o token NÃO viaja no corpo", !JSON.stringify(carga).includes("TOKEN-DE-TESTE"));
}

console.log(`\n${pass} passaram, ${fail} falharam\n`);
process.exit(fail === 0 ? 0 : 1);
