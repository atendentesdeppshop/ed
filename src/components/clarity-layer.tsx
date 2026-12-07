"use client";

import { useEffect } from "react";

/**
 * Marca a gravação do Clarity com a camada que o cloaker atribuiu ao visitante.
 *
 * No painel do Clarity isso vira a etiqueta `user_layer`, permitindo ver a
 * distribuição das camadas e — o mais útil — FILTRAR as gravações por camada,
 * para assistir o que um visitante barrado fez na tela antes de sair.
 *
 *   camada 1 = white (bot, crawler, ou sem o cookie xcat_valid)
 *   camada 2 = white (desktop, idioma pt, país bloqueado, fora do app da Meta)
 *   camada 3 = black (tráfego limpo — viu a oferta)
 *
 * A camada 2 é a que merece atenção: a 1 é quase sempre robô, mas na 2 pode
 * haver gente de verdade sendo barrada.
 *
 * Renderiza nos DOIS ramos da rota (white e black), senão a estatística fica
 * enviesada — só apareceria quem passou.
 *
 * Complementa a etiqueta `visita` (definida no layout): uma diz QUEM é o
 * visitante, esta diz EM QUE CAMADA ele caiu. Ver docs/cloaker.md.
 */
export default function ClarityLayer({ layer }: { layer: number }) {
  useEffect(() => {
    try {
      const c = (window as any).clarity;
      if (typeof c === "function") {
        c("set", "user_layer", String(layer));
      }
    } catch {
      /* nunca deixar a telemetria quebrar a página */
    }
  }, [layer]);

  return null;
}
