/**
 * Testes da classificação de IP (filtro 8).
 *
 * Rodar:  npx tsx src/utils/is-suspicious-IP.test.ts
 *
 * Testa a função pura `classificarIP`, sem tocar a rede.
 *
 * O bloco que mais importa é o das OPERADORAS DE CELULAR: como 100% do tráfego
 * do funil é móvel, marcar uma operadora como datacenter bloquearia compradores
 * reais em massa. Ver docs/cloaker.md.
 */
import { classificarIP } from "./is-suspicious-IP";

let pass = 0;
let fail = 0;
function check(nome: string, real: boolean, esperado: boolean) {
  const ok = real === esperado;
  ok ? pass++ : fail++;
  console.log(`${ok ? "  ok  " : " FALHA"} | ${nome.padEnd(50)} => ${real} (esperado ${esperado})`);
}
const s = (info: Parameters<typeof classificarIP>[0]) => classificarIP(info).suspeito;

console.log("\n=== DATACENTER / NUVEM: deve bloquear ===");
check("Amazon AWS", s({ provider: "Amazon.com, Inc." }), true);
check("AWS (sigla)", s({ provider: "AWS EC2 us-east-1" }), true);
check("Google Cloud", s({ provider: "Google Cloud Platform" }), true);
check("Microsoft Azure", s({ provider: "Microsoft Azure" }), true);
check("DigitalOcean", s({ provider: "DigitalOcean, LLC" }), true);
check("Hetzner", s({ provider: "Hetzner Online GmbH" }), true);
check("OVH", s({ provider: "OVH SAS" }), true);
check("Linode", s({ provider: "Linode, LLC" }), true);
check("Vultr", s({ provider: "Vultr Holdings" }), true);
check("Contabo", s({ provider: "Contabo GmbH" }), true);
check("Hosting genérico", s({ provider: "XYZ Hosting Solutions" }), true);
check("Datacenter genérico", s({ provider: "Global Datacenter Ltd" }), true);

console.log("\n=== VPN / PROXY / TOR: deve bloquear ===");
check("proxy = yes", s({ proxy: "yes", type: "VPN" }), true);
check("tipo VPN", s({ proxy: "no", type: "VPN" }), true);
check("tipo Tor", s({ proxy: "no", type: "TOR" }), true);
check("Servidor comprometido", s({ proxy: "no", type: "Compromised Server" }), true);

console.log("\n=== PAÍSES BLOQUEADOS ===");
check("Brasil", s({ isocode: "BR" }), true);
check("Rússia", s({ isocode: "RU" }), true);

console.log("\n=== OPERADORAS DE CELULAR: NUNCA bloquear (é o comprador!) ===");
check("Verizon Wireless", s({ provider: "Verizon Wireless", isocode: "US" }), false);
check("T-Mobile USA", s({ provider: "T-Mobile USA, Inc.", isocode: "US" }), false);
check("AT&T Mobility", s({ provider: "AT&T Mobility LLC", isocode: "US" }), false);
check("Sprint", s({ provider: "Sprint PCS", isocode: "US" }), false);
check("Vodafone", s({ provider: "Vodafone Group", isocode: "US" }), false);
check("Comcast (banda larga)", s({ provider: "Comcast Cable", isocode: "US" }), false);
check("Charter/Spectrum", s({ provider: "Charter Communications", isocode: "US" }), false);

console.log("\n=== REDE DA PLATAFORMA DE ANÚNCIO: deve bloquear ===");
// Caso real: visita 6h4n081a, 03/08, IP 173.252.95.0 chegou na oferta preta.
// O proxycheck devolveu Business (não hosting), o UA era Chrome genérico sem
// marcador de robô, e o filtro 7 passou somando referer+fbclid. Oito filtros
// atravessados. A Meta não vende internet para consumidor: IP dela nunca compra.
check("Facebook, Inc. (caso 6h4n081a)", s({ provider: "Facebook, Inc.", type: "Business", isocode: "US" }), true);
check("Meta Platforms", s({ provider: "Meta Platforms Ireland", isocode: "US" }), true);
check("Google LLC (rede corporativa)", s({ provider: "Google LLC", isocode: "US" }), true);
check("ByteDance", s({ provider: "ByteDance Ltd", isocode: "US" }), true);
check("TikTok", s({ provider: "TikTok Pte Ltd", isocode: "US" }), true);

console.log("\n=== ARMADILHAS DE SUBSTRING: NÃO podem casar ===");
check("Colorado (contém 'colo')", s({ provider: "Colorado Wireless LLC", isocode: "US" }), false);
check("Colombia (contém 'colo')", s({ provider: "Colombia Movil", isocode: "US" }), false);
check("TIM (operadora)", s({ provider: "TIM Celular", isocode: "US" }), false);
check("Google Fiber (ISP residencial)", s({ provider: "Google Fiber Inc", isocode: "US" }), false);
// Encontrados em 06/08/2026 auditando os REPROVADOS reais dos últimos 4 dias.
// `x corp` e `snap inc` estavam sem borda de palavra e barravam empresa que
// não tem nada a ver com plataforma de anúncio. A IFX é operadora
// latino-americana: o IP 200.110.149.164, da Argentina, foi barrado como se
// fosse a rede do X.
check("IFX Corporation (contém 'x corp')", s({ provider: "IFX Corporation", type: "Business", isocode: "AR" }), false);
check("BlueSnap (contém 'snap inc')", s({ provider: "BlueSnap Inc", isocode: "US" }), false);
// E o que a borda NÃO pode quebrar: as plataformas de verdade seguem barradas.
check("X Corp (a plataforma mesmo)", s({ provider: "X Corp", isocode: "US" }), true);
check("Snap Inc (a plataforma mesmo)", s({ provider: "Snap Inc", isocode: "US" }), true);
check("Twitter Inc (a plataforma mesmo)", s({ provider: "Twitter Inc", isocode: "US" }), true);

console.log("\n=== TRÁFEGO LIMPO: libera ===");
check("residencial US sem sinal", s({ proxy: "no", type: "Residential", provider: "Some ISP", isocode: "US" }), false);
check("objeto vazio", s({}), false);

console.log(`\n=== RESULTADO: ${pass} ok, ${fail} falha(s) ===\n`);
if (fail > 0) process.exit(1);
