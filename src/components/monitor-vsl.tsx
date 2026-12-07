"use client";

import { useEffect } from "react";

/**
 * Percebe quando a VTurb recusa a licença deste domínio e avisa o servidor.
 *
 * A checagem de licença é uma requisição que o player faz para
 * `license.vturb.com/check`. Quando o domínio está bloqueado ela volta 451 e o
 * vídeo não toca — para todo mundo, sem nada aparecer no nosso log, porque a
 * conversa é entre o navegador do visitante e a VTurb.
 *
 * Este componente é PASSIVO: observa o status daquela requisição e não altera
 * nada dela. Não intercepta outras chamadas, não lê corpo de resposta, não
 * bloqueia nada. Se qualquer coisa aqui falhar, falha em silêncio — o vídeo é
 * mais importante que a telemetria.
 *
 * Renderiza null; existe só pelo efeito.
 */

const ALVO = "license.vturb.com";
const DESTINO = "/api/saude-vsl";

export default function MonitorVsl() {
  useEffect(() => {
    let jaRelatou = false;

    const relatar = (status: number) => {
      // Um relato por carregamento de página. Sem isto, um bloqueio geraria uma
      // requisição por visitante por tentativa — e o servidor da VTurb é
      // consultado mais de uma vez por sessão.
      if (jaRelatou) return;
      jaRelatou = true;
      try {
        const corpo = JSON.stringify({
          status,
          host: location.host,
          caminho: location.pathname,
        });
        // sendBeacon não bloqueia e sobrevive à saída da página.
        if (navigator.sendBeacon) {
          navigator.sendBeacon(DESTINO, new Blob([corpo], { type: "application/json" }));
        } else {
          void fetch(DESTINO, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: corpo,
            keepalive: true,
          }).catch(() => {});
        }
      } catch {
        // telemetria nunca atrapalha a página
      }
    };

    // O player usa XMLHttpRequest para a checagem de licença. O `fetch` é
    // coberto também, para o caso de mudarem de método numa versão futura.
    // `open` é sobrecarregado (2 ou 5 argumentos), então a substituição recebe o
    // resto solto e repassa intacto. O cast final é o que casa com as duas
    // formas — sem ele o TypeScript exige uma das duas e quebra a outra.
    const abrirOriginal = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (
      this: XMLHttpRequest,
      metodo: string,
      url: string | URL,
      ...resto: unknown[]
    ) {
      try {
        if (String(url).includes(ALVO)) {
          this.addEventListener("load", () => {
            if (this.status >= 400) relatar(this.status);
          });
        }
      } catch {
        // se a inspeção falhar, a requisição segue intacta
      }
      return (abrirOriginal as (...a: unknown[]) => void).apply(this, [metodo, url, ...resto]);
    } as typeof XMLHttpRequest.prototype.open;

    const fetchOriginal = window.fetch;
    window.fetch = async function (...args: Parameters<typeof fetchOriginal>) {
      const resposta = await fetchOriginal.apply(this, args);
      try {
        const url = typeof args[0] === "string" ? args[0] : (args[0] as Request)?.url ?? "";
        if (url.includes(ALVO) && resposta.status >= 400) relatar(resposta.status);
      } catch {
        // idem
      }
      return resposta;
    };

    return () => {
      XMLHttpRequest.prototype.open = abrirOriginal;
      window.fetch = fetchOriginal;
    };
  }, []);

  return null;
}
