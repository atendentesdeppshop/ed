/**
 * Pontuação mínima para considerar que o acesso veio do navegador interno
 * (in-app) do Facebook/Instagram.
 *
 * Como os pontos são distribuídos:
 *   +2  User-Agent da Meta  -> sinal FORTE, só existe dentro do app
 *   +2  X-Requested-With    -> sinal FORTE, só existe dentro do app (Android)
 *   +1  Referer da Meta     -> sinal fraco, pode vir de aba comum
 *   +1  fbclid/igshid       -> sinal fraco, sobrevive se o link for colado em outro navegador
 *
 * Com 2, é preciso um sinal FORTE (ou dois fracos juntos): só passa quem
 * está de fato no navegador do app.
 * Com 1, bastaria o fbclid — e como todo clique em anúncio da Meta carrega
 * fbclid, passaria também quem abriu no Chrome/Safari. Ou seja, 1 responde
 * "veio de anúncio?" e 2 responde "está dentro do app?".
 */
const MIN_SCORE_IN_APP = 2;

/**
 * Pontuação bruta do teste in-app, sem aplicar o limiar.
 *
 * Existe para o LOG: saber só "passou/não passou" não diz se o visitante estava
 * de fato no app (sinal forte, 2 pontos de uma vez) ou se entrou somando dois
 * sinais fracos (referer + fbclid). Essa diferença é o que separa um lead do
 * app de alguém no Safari que clicou no anúncio.
 */
export function pontuacaoInApp(headers: Headers, url?: string): { pontos: number; forte: boolean } {
  const referer = headers.get('referer')?.toLowerCase() || '';
  const userAgent = headers.get('User-Agent')?.toLowerCase() || '';
  const requestedWith = headers.get('X-Requested-With')?.toLowerCase() || '';

  const uaForte = /fb_iab|fbav|fban|iabmv|instagram|barcelona/i.test(userAgent);
  const xrwForte =
    requestedWith.includes('com.facebook.katana') ||
    requestedWith.includes('com.facebook.lite') ||
    requestedWith.includes('com.facebook.orca') ||
    requestedWith.includes('com.instagram.android') ||
    requestedWith.includes('com.instagram.lite') ||
    requestedWith.includes('com.instagram.barcelona');

  let pontos = 0;
  if (uaForte) pontos += 2;
  if (xrwForte) pontos += 2;
  if (referer.includes('facebook.com') || referer.includes('instagram.com') || referer.includes('threads.net')) pontos += 1;
  if (url) {
    try {
      const sp = new URL(url).searchParams;
      if (sp.has('fbclid') || sp.has('igshid')) pontos += 1;
    } catch {
      /* URL relativa */
    }
  }

  return { pontos, forte: uaForte || xrwForte };
}

export function isFacebookOrInstagramBrowser(headers: Headers, url?: string): boolean {
  const referer = headers.get('referer')?.toLowerCase() || '';
  const userAgent = headers.get('User-Agent')?.toLowerCase() || '';
  const requestedWith = headers.get('X-Requested-With')?.toLowerCase() || '';

  let score = 0;

  // 1. User-Agent dos apps da Meta (sinal forte)
  //    fban/fbav = Facebook (iOS/Android), fb_iab = navegador interno do Android,
  //    iabmv = in-app browser da Meta, instagram = app do Instagram,
  //    barcelona = Threads (nome interno do app)
  if (/fb_iab|fbav|fban|iabmv|instagram|barcelona/i.test(userAgent)) {
    score += 2;
  }

  // 2. X-Requested-With (sinal forte, enviado pelos apps Android)
  //    Inclui as versões Lite, usadas em aparelhos mais simples.
  if (
    requestedWith.includes('com.facebook.katana') ||   // Facebook Android
    requestedWith.includes('com.facebook.lite') ||     // Facebook Lite
    requestedWith.includes('com.facebook.orca') ||     // Messenger
    requestedWith.includes('com.instagram.android') || // Instagram Android
    requestedWith.includes('com.instagram.lite') ||    // Instagram Lite
    requestedWith.includes('com.instagram.barcelona')  // Threads
  ) {
    score += 2;
  }

  // 3. Referer (sinal fraco: pode ocorrer fora do app)
  if (referer.includes('facebook.com') || referer.includes('instagram.com') || referer.includes('threads.net')) {
    score += 1;
  }

  // 4. Parâmetros de clique na URL (sinal fraco: sobrevivem a copiar/colar o link)
  if (url) {
    try {
      const searchParams = new URL(url).searchParams;
      if (searchParams.has('fbclid') || searchParams.has('igshid')) {
        score += 1;
      }
    } catch (e) {
      // Falha ao analisar URL (pode ser relativa)
    }
  }

  return score >= MIN_SCORE_IN_APP;
}

export function isBot(userAgent: string): boolean {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();

  // Genéricos: cobrem a maioria dos crawlers (googlebot, bingbot, ahrefsbot...)
  if (/bot|spider|crawler|headless|phantomjs|puppeteer|playwright|selenium/i.test(ua)) {
    return true;
  }

  // Rastreadores da Google que NÃO trazem "bot" no nome
  if (/mediapartners-google|apis-google|google-inspectiontool|googleother|google-extended|google-safety|google favicon|read-aloud/i.test(ua)) {
    return true;
  }

  // Outros buscadores e prévias de link
  // Obs.: usar o nome exato do robô (petalbot, pinterestbot) e não a marca solta,
  // senão o navegador interno desses apps seria marcado como bot.
  if (/bingpreview|yandex|baiduspider|duckduckbot|slurp|petalbot|applebot|facebookexternalhit|facebookcatalog|whatsapp\/|telegrambot|twitterbot|linkedinbot|discordbot|slackbot|embedly|quora link preview|pinterestbot/i.test(ua)) {
    return true;
  }

  // Coleta de IA / dados
  if (/gptbot|oai-searchbot|chatgpt-user|claudebot|anthropic-ai|perplexitybot|ccbot|bytespider|amazonbot|meta-externalagent/i.test(ua)) {
    return true;
  }

  // Ferramentas de espionagem de anúncio (concorrentes procurando criativos/funis)
  if (/adheart|dropispy|bigspy|poweradspy|anstrex|minea|adspy|adplexity|spyfu|semrush|ahrefs|similarweb/i.test(ua)) {
    return true;
  }

  return false;
}
