/**
 * Envio de alerta para o Telegram, a partir do funil.
 *
 * Cópia deliberada do mesmo utilitário do painel (digi-dash). São dois
 * repositórios separados e não há como importar de um para o outro; duplicar
 * trinta linhas é mais honesto do que criar um pacote compartilhado para isto.
 *
 * Sem as variáveis configuradas a função não faz nada e não reclama — o funil
 * continua rodando inerte, do mesmo jeito que a gravação de evento fica quieta
 * sem DATABASE_URL. Alerta que derruba o serviço que deveria vigiar é pior que
 * não ter alerta.
 *
 * `TELEGRAM_CHAT_ID` aceita um destino ou vários, separados por vírgula. Id de
 * grupo é NEGATIVO (`-1001234567890`); o sinal faz parte do valor.
 */
function destinos(): string[] {
  return (process.env.TELEGRAM_CHAT_ID || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function enviarAlerta(texto: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chats = destinos();
  if (!token || chats.length === 0) return false;

  const idas = await Promise.all(
    chats.map(async (chat) => {
      try {
        const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            chat_id: chat,
            text: texto,
            parse_mode: "HTML",
            disable_web_page_preview: true,
          }),
        });
        if (!r.ok) {
          console.log(`[Alerta] Telegram recusou o destino ${chat}: ${r.status} ${(await r.text()).slice(0, 160)}`);
          return false;
        }
        return true;
      } catch (erro) {
        console.log(`[Alerta] falha ao enviar para ${chat}: ${erro}`);
        return false;
      }
    })
  );

  // Basta um destino ter recebido para o alerta valer como entregue.
  return idas.some(Boolean);
}
