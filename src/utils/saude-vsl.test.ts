/**
 * Testes da decisão de alertar sobre a VSL bloqueada.
 *
 * Rodar:  npx tsx src/utils/saude-vsl.test.ts
 *
 * O relato vem do NAVEGADOR do visitante, então é dado não confiável: qualquer
 * um pode postar qualquer coisa em /api/saude-vsl. Estes testes existem tanto
 * para garantir que o bloqueio real vira aviso quanto para garantir que lixo
 * não vira aviso.
 */
import { avaliarRelato } from "./saude-vsl";

let pass = 0;
let fail = 0;

function ok(nome: string, condicao: boolean, detalhe?: string) {
  if (condicao) pass++;
  else {
    fail++;
    console.log(`  FALHOU: ${nome}${detalhe ? ` — ${detalhe}` : ""}`);
  }
}

console.log("\nDecisão de alerta da VSL\n");

// --- o caso real, medido em 06/08 ------------------------------------------
{
  const a = avaliarRelato({ status: 451, host: "www.sacredkey.site", caminho: "/sacred" });
  ok("451 vira alerta", a !== null);
  ok("o texto diz o domínio", a?.texto.includes("www.sacredkey.site") === true);
  ok("o texto diz o status", a?.texto.includes("451") === true);
  ok("explica o que é 451", a?.texto.includes("motivo legal") === true);
}

{
  const a = avaliarRelato({ status: 403, host: "www.sacredkey.site" });
  ok("403 também vira alerta (licença revogada)", a !== null);
  ok("sem caminho, não quebra", a?.texto.includes("?") === true);
}

// --- o que NÃO pode virar alerta -------------------------------------------
{
  ok("200 não alerta", avaliarRelato({ status: 200, host: "x.site" }) === null);
  ok("404 não alerta", avaliarRelato({ status: 404, host: "x.site" }) === null);
  // Servidor deles fora do ar é passageiro; alertaria a cada oscilação e
  // gastaria a atenção que o aviso de bloqueio precisa ter.
  ok("500 não alerta (oscilação, não bloqueio)", avaliarRelato({ status: 500, host: "x.site" }) === null);
  ok("503 não alerta", avaliarRelato({ status: 503, host: "x.site" }) === null);
}

// --- dado sujo vindo do navegador ------------------------------------------
{
  ok("status como texto não alerta", avaliarRelato({ status: "451", host: "x.site" }) === null);
  ok("status ausente não alerta", avaliarRelato({ status: undefined, host: "x.site" }) === null);
  ok("host ausente não alerta", avaliarRelato({ status: 451, host: undefined }) === null);
  ok("host vazio não alerta", avaliarRelato({ status: 451, host: "   " }) === null);
  ok("host não-texto não alerta", avaliarRelato({ status: 451, host: { a: 1 } }) === null);
}

{
  // Ninguém enche o Telegram com um host de 10 mil caracteres.
  const a = avaliarRelato({ status: 451, host: "x".repeat(5000) });
  ok("host gigante é cortado", a !== null && a.chave.length < 200, `${a?.chave.length}`);
}

// --- a chave, que governa o silêncio ---------------------------------------
{
  const a = avaliarRelato({ status: 451, host: "a.site" });
  const b = avaliarRelato({ status: 451, host: "a.site", caminho: "/outra" });
  ok("mesmo domínio gera a mesma chave (não repete o aviso)", a?.chave === b?.chave);

  const c = avaliarRelato({ status: 451, host: "b.site" });
  ok("domínio diferente gera chave diferente (fura o silêncio)", a?.chave !== c?.chave);
  ok("a chave carrega o domínio", c?.chave.includes("b.site") === true);
}

console.log(`\n${pass} passaram, ${fail} falharam\n`);
process.exit(fail === 0 ? 0 : 1);
