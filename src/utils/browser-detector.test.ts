/**
 * Testes do browser-detector.
 *
 * Rodar:  npx tsx src/utils/browser-detector.test.ts
 *
 * Não usa framework de teste (o projeto não tem um) — é um script que sai com
 * código 1 se algum caso falhar.
 *
 * O bug mais caro aqui é o FALSO POSITIVO: um comprador real marcado como bot
 * vê a página white, não compra, e nada denuncia isso nos logs. Por isso os
 * blocos "NÃO podem ser vistos como bot" e "FORA DO APP" importam tanto quanto
 * os de detecção. Ver docs/cloaker.md.
 */
import { isFacebookOrInstagramBrowser, isBot } from "./browser-detector";

const UA = {
  // navegadores internos (in-app) da Meta
  fbIOS: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21A329 [FBAN/FBIOS;FBDV/iPhone14,2;FBMD/iPhone;FBSN/iOS;FBSV/17.0;FBSS/3;FBID/phone;FBLC/en_US;FBOP/5]",
  igIOS: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21A329 Instagram 302.0.0.23.113 (iPhone14,2; iOS 17_0; en_US; en-US; scale=3.00; 1170x2532)",
  fbAndroid: "Mozilla/5.0 (Linux; Android 13; SM-S908E Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/440.0.0.32.116;]",

  // navegadores comuns (fora do app)
  safari: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  chromeAndroid: "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  chromeIOS: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.0.0 Mobile/15E148 Safari/604.1",
  googleApp: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) GSA/291.0.585705393 Mobile/15E148 Safari/604.1",

  // apps com navegador interno que NÃO podem ser confundidos com bot
  pinterestApp: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 Pinterest/11.30 Mobile/15E148",
  petalBrowser: "Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 PetalSearch/5.0",

  // robôs
  googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  mediapartners: "Mediapartners-Google",
  inspection: "Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)",
  fbScraper: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  whatsappCrawler: "WhatsApp/2.23.20.0",
  pinterestBot: "Mozilla/5.0 (compatible; Pinterestbot/1.0; +http://www.pinterest.com/bot.html)",
  gptbot: "Mozilla/5.0 (compatible; GPTBot/1.0)",
  bytespider: "Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 Bytespider",

  // automação e espionagem de anúncio
  headless: "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/120.0.0.0",
  playwright: "Mozilla/5.0 playwright/1.40",
  adheart: "Mozilla/5.0 AdHeart/1.0",
  bigspy: "Mozilla/5.0 BigSpy/2.0",
  anstrex: "Mozilla/5.0 Anstrex/1.0",
  adplexity: "Mozilla/5.0 AdPlexity/3.1",
  minea: "Mozilla/5.0 Minea/1.0",
};

function hdrs(o: Record<string, string>) {
  const h = new Headers();
  Object.entries(o).forEach(([k, v]) => h.set(k, v));
  return h;
}

let pass = 0;
let fail = 0;
function check(nome: string, real: boolean, esperado: boolean) {
  const ok = real === esperado;
  ok ? pass++ : fail++;
  console.log(`${ok ? "  ok  " : " FALHA"} | ${nome.padEnd(52)} => ${real} (esperado ${esperado})`);
}

console.log("\n=== IN-APP: está dentro do app da Meta (deve passar) ===");
check("Facebook iOS in-app", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.fbIOS })), true);
check("Instagram iOS in-app", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.igIOS })), true);
check("Facebook Android in-app", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.fbAndroid })), true);
check("Android via X-Requested-With (Facebook)", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.chromeAndroid, "X-Requested-With": "com.facebook.katana" })), true);
check("Facebook Lite", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.chromeAndroid, "X-Requested-With": "com.facebook.lite" })), true);
check("Instagram Lite", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.chromeAndroid, "X-Requested-With": "com.instagram.lite" })), true);
check("Messenger", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.chromeAndroid, "X-Requested-With": "com.facebook.orca" })), true);

console.log("\n=== FORA DO APP: com MIN_SCORE_IN_APP=2 deve barrar ===");
check("Safari puro", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.safari })), false);
check("Chrome iOS + fbclid (abriu fora do app)", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.chromeIOS }), "https://x.com/?fbclid=abc"), false);
check("Chrome Android + fbclid", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.chromeAndroid }), "https://x.com/?fbclid=abc"), false);
check("App do Google (GSA)", isFacebookOrInstagramBrowser(hdrs({ "User-Agent": UA.googleApp })), false);

console.log("\n=== BOTS: devem ser detectados ===");
check("Googlebot", isBot(UA.googlebot), true);
check("Mediapartners-Google (não tem 'bot')", isBot(UA.mediapartners), true);
check("Google-InspectionTool (não tem 'bot')", isBot(UA.inspection), true);
check("facebookexternalhit", isBot(UA.fbScraper), true);
check("WhatsApp (prévia de link)", isBot(UA.whatsappCrawler), true);
check("Pinterestbot", isBot(UA.pinterestBot), true);
check("GPTBot", isBot(UA.gptbot), true);
check("Bytespider (TikTok)", isBot(UA.bytespider), true);

console.log("\n=== AUTOMAÇÃO E ESPIONAGEM: devem ser detectados ===");
check("HeadlessChrome", isBot(UA.headless), true);
check("Playwright", isBot(UA.playwright), true);
check("AdHeart", isBot(UA.adheart), true);
check("BigSpy", isBot(UA.bigspy), true);
check("Anstrex", isBot(UA.anstrex), true);
check("AdPlexity", isBot(UA.adplexity), true);
check("Minea", isBot(UA.minea), true);

console.log("\n=== USUÁRIOS REAIS: NÃO podem ser marcados como bot ===");
check("Safari iPhone", isBot(UA.safari), false);
check("Chrome Android (Pixel)", isBot(UA.chromeAndroid), false);
check("Chrome iOS", isBot(UA.chromeIOS), false);
check("App do Google (GSA)", isBot(UA.googleApp), false);
check("Facebook in-app iOS", isBot(UA.fbIOS), false);
check("Instagram in-app iOS", isBot(UA.igIOS), false);
check("Facebook in-app Android", isBot(UA.fbAndroid), false);
check("Pinterest app (navegador interno)", isBot(UA.pinterestApp), false);
check("PetalSearch (navegador)", isBot(UA.petalBrowser), false);

console.log(`\n=== RESULTADO: ${pass} ok, ${fail} falha(s) ===\n`);
if (fail > 0) process.exit(1);
