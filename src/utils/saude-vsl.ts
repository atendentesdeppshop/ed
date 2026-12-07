/**
 * Decide se um relato de falha da VSL vira alerta.
 *
 * Função PURA de propósito: sem rede, sem banco. Quem chama é a rota
 * `/api/saude-vsl`, que recebe o relato do navegador do visitante.
 *
 * Por que o navegador e não o servidor: a checagem de licença da VTurb roda no
 * navegador de quem visita, e o endpoint dela (`license.vturb.com/check`) fica
 * atrás de Cloudflare — consulta de servidor toma 403 mesmo para os domínios
 * que funcionam. Quem consegue ver a verdade é a página, no cliente.
 *
 * Ver docs/superpowers/specs/ e o diagnóstico de 06/08/2026: o domínio
 * sacredkey.site respondia `license error(451)` com a mensagem "Esse domínio
 * foi bloqueado por tempo indeterminado", enquanto o prayerlight.site tocava
 * normalmente. Antes disso, a descoberta era pela queda no faturamento.
 */

export type RelatoVsl = {
  status: unknown;
  host: unknown;
  caminho?: unknown;
};

export type Alerta = {
  chave: string;
  texto: string;
};

/**
 * Status que significam "a VTurb recusou este domínio".
 *
 * 451 é o código de bloqueio por motivo legal — é o que a VTurb devolve para
 * domínio bloqueado. 403 entra porque uma licença revogada pode voltar como
 * proibição comum.
 *
 * Deliberadamente NÃO inclui 5xx nem falha de rede: servidor deles fora do ar é
 * problema passageiro e alertaria a cada oscilação, gastando a atenção que o
 * aviso de bloqueio precisa ter.
 */
const STATUS_DE_BLOQUEIO = new Set([451, 403]);

/** Limite defensivo: o relato vem do navegador, então é dado não confiável. */
const MAX_TEXTO = 120;

function textoCurto(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const limpo = v.trim().slice(0, MAX_TEXTO);
  return limpo.length > 0 ? limpo : null;
}

export function avaliarRelato(relato: RelatoVsl): Alerta | null {
  const status = typeof relato.status === "number" ? relato.status : NaN;
  if (!STATUS_DE_BLOQUEIO.has(status)) return null;

  const host = textoCurto(relato.host);
  if (!host) return null;

  const caminho = textoCurto(relato.caminho) ?? "?";

  // A chave inclui o host: bloquear um segundo domínio é notícia nova e precisa
  // furar o silêncio do primeiro.
  return {
    chave: `vsl:${host}:${status}`,
    texto:
      `🔴 <b>VSL bloqueada pela VTurb</b>\n\n` +
      `A checagem de licença respondeu <b>${status}</b> em <code>${host}</code>.\n` +
      `Página: <code>${caminho}</code>\n\n` +
      (status === 451
        ? `451 é bloqueio por motivo legal — é o mesmo que derrubou o sacredkey.site.\n\n`
        : `\n`) +
      `O vídeo não toca para ninguém neste domínio. Trocar o destino do ` +
      `redirect para um domínio reserva move o tráfego novo sem editar campanha.`,
  };
}
