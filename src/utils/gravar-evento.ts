/**
 * Grava os eventos do funil no Postgres.
 *
 * Duas regras inegociáveis:
 *
 *  1. NUNCA bloqueia a resposta. A chamada acontece dentro de `after()`, que
 *     roda depois que a página já foi enviada ao visitante.
 *  2. NUNCA derruba a página. Qualquer erro é engolido e registrado no log.
 *     Se o banco cair, a venda acontece igual e só o evento se perde.
 */
import { neon } from "@neondatabase/serverless";
import { derivarEventos, type EntradaEvento, type EventoFunil } from "./evento-funil";

/**
 * Quantas vezes tentar antes de desistir de um evento.
 *
 * Medido na conferência de 04/08 contra os logs: numa amostra de 30 visitas o
 * banco tinha 29 — uma se perdeu com
 * `NeonDbError: Error connecting to database: TypeError: fetch failed`.
 * É falha de conexão intermitente do Neon, não erro de dado: a mesma inserção
 * funciona na tentativa seguinte.
 *
 * Repetir sai de graça porque tudo isto roda dentro de `after()`, depois de a
 * resposta já ter ido para o visitante. E é seguro repetir porque a inserção é
 * idempotente: o `ON CONFLICT (dedup_key) DO NOTHING` garante que uma
 * tentativa que na verdade gravou, mas cuja resposta se perdeu, não vira
 * evento duplicado.
 */
const TENTATIVAS = 3;
const ESPERA_MS = [150, 500];

function ehFalhaDeConexao(erro: unknown): boolean {
  const t = String(erro);
  return /fetch failed|ECONNRESET|ETIMEDOUT|socket hang up|Error connecting/i.test(t);
}

// O tipo concreto que `neon(url)` devolve. Escrever `ReturnType<typeof neon>`
// aqui não compila: aquilo produz a forma genérica, e a chamada real devolve a
// especializada.
type ConexaoNeon = ReturnType<typeof abrirConexao>;
const abrirConexao = (url: string) => neon(url);

async function gravarUm(sql: ConexaoNeon, ev: EventoFunil): Promise<void> {
  for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa++) {
    try {
      await sql`
        INSERT INTO eventos (
          funil, etapa, tipo, lead_id, impressao, ip, pais,
          valor_cents, produto, comprador, cidade,
          campanha, criativo, posicionamento, teste, dedup_key
        ) VALUES (
          ${ev.funil}, ${ev.etapa}, ${ev.tipo}, ${ev.leadId}, ${ev.impressao},
          ${ev.ip}, ${ev.pais}, ${ev.valorCents}, ${ev.produto}, ${ev.comprador},
          ${ev.cidade}, ${ev.campanha}, ${ev.criativo}, ${ev.posicionamento},
          ${ev.teste}, ${ev.dedupKey}
        )
        ON CONFLICT (dedup_key) DO NOTHING
      `;
      return;
    } catch (erro) {
      const ultima = tentativa === TENTATIVAS;
      // Erro de dado (coluna errada, tipo inválido) não melhora repetindo —
      // desiste na hora para não gastar três tentativas com o mesmo defeito.
      if (!ehFalhaDeConexao(erro) || ultima) {
        console.log(
          `[Evento] falha ao gravar (${ev.funil}/${ev.etapa}/${ev.tipo}) ` +
          `apos ${tentativa} tentativa(s): ${erro}`
        );
        return;
      }
      await new Promise((r) => setTimeout(r, ESPERA_MS[tentativa - 1]));
    }
  }
}

export function registrarVisita(e: EntradaEvento): void {
  const eventos = derivarEventos(e);
  if (eventos.length === 0) return;

  const url = process.env.DATABASE_URL;
  if (!url) return; // sem banco configurado, o funil segue normal

  const sql = abrirConexao(url);
  for (const ev of eventos) {
    // Sem await de propósito: as inserções seguem em paralelo e cada uma cuida
    // do próprio erro. Nada aqui pode escapar e virar rejeição não tratada.
    void gravarUm(sql, ev);
  }
}
