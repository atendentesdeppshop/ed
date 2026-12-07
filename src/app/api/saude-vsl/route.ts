import { neon } from "@neondatabase/serverless";
import { avaliarRelato } from "@/utils/saude-vsl";
import { enviarAlerta } from "@/utils/alerta-telegram";

/**
 * Recebe do navegador do visitante o aviso de que a licença da VTurb recusou
 * este domínio, e avisa no Telegram.
 *
 * Com ~1200 leads por dia no sacred, o primeiro visitante depois de um bloqueio
 * dispara isto em segundos. Antes, a descoberta vinha da queda no faturamento,
 * horas depois.
 *
 * Fica inerte sem TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID e sem DATABASE_URL.
 */

// Silêncio por chave depois de avisar. A chave inclui o domínio, então um
// segundo domínio cair fura o silêncio do primeiro na hora.
const SILENCIO_HORAS = 6;

export async function POST(req: Request) {
  try {
    const relato = await req.json().catch(() => null);
    if (!relato || typeof relato !== "object") return new Response(null, { status: 204 });

    const alerta = avaliarRelato(relato);
    if (!alerta) return new Response(null, { status: 204 });

    const url = process.env.DATABASE_URL;
    if (!url) return new Response(null, { status: 204 });
    const sql = neon(url);

    // A escrita é o cadeado: só avisa quem conseguiu gravar. Sem janela entre
    // consultar e decidir, mesmo com vários visitantes relatando ao mesmo tempo
    // — e neste caso serão muitos, porque todo mundo vê a mesma falha.
    const gravou = await sql`
      INSERT INTO alertas (chave, enviado_em) VALUES (${alerta.chave}, now())
      ON CONFLICT (chave) DO UPDATE SET enviado_em = now()
      WHERE alertas.enviado_em < now() - (${SILENCIO_HORAS} || ' hours')::interval
      RETURNING chave
    `;
    if (gravou.length === 0) return new Response(null, { status: 204 });

    const ok = await enviarAlerta(alerta.texto);
    console.log(`[SaudeVSL] ${alerta.chave} | avisado=${ok}`);
    return new Response(null, { status: 204 });
  } catch (erro) {
    // Nunca propaga: é telemetria, e telemetria não pode virar erro na página.
    console.log(`[SaudeVSL] falha ao processar relato: ${erro}`);
    return new Response(null, { status: 204 });
  }
}
