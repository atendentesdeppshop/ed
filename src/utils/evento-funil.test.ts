/**
 * Testes da derivação de eventos do funil.
 *
 * Rodar:  npx tsx src/utils/evento-funil.test.ts
 *
 * Esta função define o que conta como "lead real" no dashboard. Cada bloco
 * abaixo corresponde a uma armadilha medida em produção em 01-02/08 — ver
 * docs/superpowers/specs/2026-08-02-dashboard-funil-design.md
 */
import { derivarEventos, type EntradaEvento } from "./evento-funil";

let pass = 0;
let fail = 0;
function check(nome: string, real: unknown, esperado: unknown) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  ok ? pass++ : fail++;
  console.log(`${ok ? "  ok  " : " FALHA"} | ${nome.padEnd(58)} => ${JSON.stringify(real)}`);
  if (!ok) console.log(`       esperado: ${JSON.stringify(esperado)}`);
}

const AGORA = new Date("2026-08-02T12:34:56.000Z");

function entrada(over: Partial<EntradaEvento> = {}): EntradaEvento {
  return {
    url: "https://www.iaearn.site/mason",
    camada: 3,
    leadId: "abc12345",
    impressao: "deadbeefcafe0001",
    ip: "172.56.11.19",
    pais: "US",
    teste: false,
    agora: AGORA,
    ...over,
  };
}

console.log("\n=== CAMADA: só a 3 vira evento ===");
check("camada 1 (bot) nao gera evento", derivarEventos(entrada({ camada: 1 })).length, 0);
check("camada 2 (cinza) nao gera evento", derivarEventos(entrada({ camada: 2 })).length, 0);
check("camada 3 gera um evento", derivarEventos(entrada()).length, 1);

console.log("\n=== FUNIL E ETAPA ===");
const et = (url: string) => {
  const [ev] = derivarEventos(entrada({ url }));
  return `${ev.funil}/${ev.etapa}`;
};
check("raiz do site é o funil principal", et("https://www.iaearn.site/"), "principal/vsl");
check("upsell do funil principal", et("https://www.iaearn.site/upsell-2"), "principal/upsell-2");
check("thankyou", et("https://www.iaearn.site/thankyou"), "principal/thankyou");
check("quiz fica no principal", et("https://www.iaearn.site/quiz"), "principal/quiz");
check("barra final nao muda nada", et("https://www.iaearn.site/upsell-2/"), "principal/upsell-2");

console.log("\n=== COMPRA: gera DOIS eventos ===");
const urlCompra =
  "https://www.iaearn.site/mason/upsell-1?ppayId=PPCPMTB5HI66ODIQEV&productId=PPPBERKJ" +
  "&value=42&payerName=Maryanne&status=approved&city=Kingfisher";
const compra = derivarEventos(entrada({ url: urlCompra }));
check("gera 2 eventos (comprou + viu)", compra.length, 2);
check("primeiro é a compra", compra[0].tipo, "comprou");
check("segundo é a visita", compra[1].tipo, "viu");
check("compra fica na etapa 'checkout'", compra[0].etapa, "checkout");
check("valor em centavos", compra[0].valorCents, 4200);
check("produto vem do productId, NAO do pathname", compra[0].produto, "PPPBERKJ");
check("nome do comprador", compra[0].comprador, "Maryanne");
check("cidade", compra[0].cidade, "Kingfisher");
check("evento 'viu' nao carrega valor", compra[1].valorCents, null);

console.log("\n=== COMPRA: status diferente de approved nao conta ===");
const urlRecusada = "https://www.iaearn.site/mason/upsell-1?value=42&status=refused&productId=PPPBERKJ";
check("status=refused gera so o 'viu'", derivarEventos(entrada({ url: urlRecusada })).length, 1);
check("sem status nao gera compra", derivarEventos(entrada({ url: "https://www.iaearn.site/mason/upsell-1?value=42" })).length, 1);

console.log("\n=== PRODUTO: precedência ===");
const urlCampaignCode =
  "https://www.iaearn.site/mason/upsell-4?value=14&status=approved&urlCampaignCode=PPU38CQDGR7";
check("sem productId, usa urlCampaignCode", derivarEventos(entrada({ url: urlCampaignCode }))[0].produto, "PPU38CQDGR7");
const urlAmbos =
  "https://www.iaearn.site/mason/upsell-4?value=14&status=approved&productId=PPPBF1D4&urlCampaignCode=PPU38CQDGR7";
check("com os dois, productId ganha", derivarEventos(entrada({ url: urlAmbos }))[0].produto, "PPPBF1D4");
const urlNenhum = "https://www.iaearn.site/mason/upsell-4?value=14&status=approved";
check("sem nenhum dos dois, produto é null", derivarEventos(entrada({ url: urlNenhum }))[0].produto, null);

console.log("\n=== COMPRA PELA DIGISTORE (sacred / principal) ===");
const urlDs1 =
  "https://www.iaearn.site/sacred/upsell-1?digistore_upsell_session_id=1vb2kfgoyqia6qhihsvnjat-1" +
  "&digistore_initial_product_id=700316";
const ds1 = derivarEventos(entrada({ url: urlDs1 }));
check("sufixo -1 gera compra + visita", ds1.length, 2);
check("a compra vem primeiro", ds1[0].tipo, "comprou");
check("produto vem do initial_product_id", ds1[0].produto, "700316");
check("valor fica NULO (Digistore nao manda na URL)", ds1[0].valorCents, null);

// O identificador persiste na cadeia inteira: quem RECUSA o upsell-1 chega ao
// upsell-2 carregando o mesmo parametro com sufixo -2. Contar compra ali
// multiplicaria a receita do sacred pelo tamanho da esteira.
const urlDs2 =
  "https://www.iaearn.site/sacred/upsell-2?digistore_upsell_session_id=1vb2kfgoyqia6qhihsvnjat-2" +
  "&digistore_initial_product_id=700316";
check("sufixo -2 NAO conta compra", derivarEventos(entrada({ url: urlDs2 })).length, 1);
const urlDs3 = "https://www.iaearn.site/sacred/upsell-3?digistore_upsell_session_id=abc-3";
check("sufixo -3 NAO conta compra", derivarEventos(entrada({ url: urlDs3 })).length, 1);
const urlDsSem = "https://www.iaearn.site/sacred/upsell-1?digistore_upsell_session_id=semsufixo";
check("sem sufixo NAO conta compra", derivarEventos(entrada({ url: urlDsSem })).length, 1);
// "-11" nao pode casar como se fosse "-1"
const urlDs11 = "https://www.iaearn.site/sacred/upsell-1?digistore_upsell_session_id=abc-11";
check("sufixo -11 NAO conta compra", derivarEventos(entrada({ url: urlDs11 })).length, 1);

console.log("\n=== ORIGEM (UTM) ===");
const urlUtm =
  "https://www.iaearn.site/mason?utm_campaign=CBO-OF05&utm_content=B04-C04&utm_term=Facebook_Stories";
const comUtm = derivarEventos(entrada({ url: urlUtm }))[0];
check("campanha", comUtm.campanha, "CBO-OF05");
check("criativo", comUtm.criativo, "B04-C04");
check("posicionamento", comUtm.posicionamento, "Facebook_Stories");
check("sem utm vira null", derivarEventos(entrada())[0].campanha, null);

console.log("\n=== BYPASS DE TESTE ===");
check("acesso por bypass sai marcado", derivarEventos(entrada({ teste: true }))[0].teste, true);
check("acesso normal nao sai marcado", derivarEventos(entrada())[0].teste, false);

console.log("\n=== DEDUPE: as duas chamadas do Next viram um evento ===");
const a = derivarEventos(entrada({ agora: new Date("2026-08-02T12:34:10.000Z") }))[0];
const b = derivarEventos(entrada({ agora: new Date("2026-08-02T12:34:59.000Z") }))[0];
check("mesmo minuto => mesma chave", a.dedupKey === b.dedupKey, true);
const c = derivarEventos(entrada({ agora: new Date("2026-08-02T12:35:00.000Z") }))[0];
check("minuto seguinte => chave diferente", a.dedupKey === c.dedupKey, false);
check("chave usa minuto em UTC", a.dedupKey.includes("2026-08-02T12:34"), true);
const outroLead = derivarEventos(entrada({ leadId: "outro999" }))[0];
check("lead diferente => chave diferente", a.dedupKey === outroLead.dedupKey, false);

console.log("\n=== DEDUPE: duas compras no mesmo minuto nao colidem ===");
const compraA = derivarEventos(entrada({ url: "https://www.iaearn.site/mason/upsell-1?value=42&status=approved&productId=AAA" }))[0];
const compraB = derivarEventos(entrada({ url: "https://www.iaearn.site/mason/upsell-1?value=67&status=approved&productId=BBB" }))[0];
check("produtos diferentes => chaves diferentes", compraA.dedupKey === compraB.dedupKey, false);

console.log("\n=== URL INVÁLIDA: nao derruba a pagina ===");
check("url vazia nao gera evento", derivarEventos(entrada({ url: "" })).length, 0);
check("url quebrada nao gera evento", derivarEventos(entrada({ url: "nao-e-url" })).length, 0);

console.log("\n=== PRAYER: compra do front pela sessão da Digistore ===");
const compraPrayer = derivarEventos(entrada({
  url: "https://www.prayeright.site/prayer/upsell-4?digistore_upsell_session_id=abc-1&digistore_initial_product_id=700679",
}));
const compradoPrayer = compraPrayer.filter(ev => ev.tipo === "comprou");
check("sufixo -1 conta compra", compradoPrayer.length, 1);
check("compra sai no funil principal", compradoPrayer[0]?.funil, "principal");
check("produto vem da URL", compradoPrayer[0]?.produto, "700679");
const semCompraPrayer = derivarEventos(entrada({
  url: "https://www.prayeright.site/prayer/upsell-1?digistore_upsell_session_id=abc-2",
}));
check("sufixo -2 nao conta compra", semCompraPrayer.some(ev => ev.tipo === "comprou"), false);

console.log(`\n=== RESULTADO: ${pass} ok, ${fail} falha(s) ===\n`);
if (fail > 0) process.exit(1);
