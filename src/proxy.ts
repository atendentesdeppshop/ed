import { NextRequest, NextResponse } from 'next/server';
import { getUserLayer } from '@/utils/get-user-layer';

// Chave-mestra: quem tem ela vê a página black de qualquer lugar, ignorando os
// filtros. Não aparece em anúncio nenhum. A comparação ignora maiúsculas.
const localTestParam = 'xSvEyAogeImhnTAP';

// Chaves de entrada do anúncio (?xcat=). Ao rotacionar, NUNCA troque de uma vez:
// os anúncios já no ar carregam a antiga, e apagá-la derruba o lead na white
// sem erro. Adicione a nova em paramList, espere o log de chave aposentada
// sumir, e só então remova a velha.
const paramList: Record<string, string> = {
  'Ukxidj6qY8JRRa1': 'new',
  'KPTSqxgasIkXDb2': 'new',
};

const chavesAposentadas = new Set<string>();

function novoIdVisita(): string {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 8);
}

export async function proxy(req: NextRequest) {
  const { nextUrl } = req;
  const url = nextUrl.toString() || '';
  const host = nextUrl.hostname.toLowerCase() || '';
  const params = nextUrl.searchParams;

  // Funil de aprovação da Digistore. Fica ANTES do cloaker: o revisor tem que
  // ver a página sempre, sem filtro. A trava é nos dois sentidos — no domínio
  // de aprovação só existem estas páginas; nos domínios de campanha, /aprovacao
  // não existe. As listas começam vazias. Preencher quando houver domínio e HTML.
  const HOSTS_APROVACAO = new Set<string>();
  const PAGINAS_APROVACAO = new Map<string, string>();

  if (HOSTS_APROVACAO.has(host)) {
    const caminho = nextUrl.pathname.toLowerCase().replace(/\/+$/, '') || '/';

    if (caminho.startsWith('/img/') || caminho.startsWith('/files/')) {
      const arquivo = nextUrl.clone();
      arquivo.pathname = `/aprovacao${caminho}`;
      return NextResponse.rewrite(arquivo);
    }

    const pagina = PAGINAS_APROVACAO.get(caminho);
    if (!pagina) {
      console.log(`[Aprovacao] 404 em ${host}${nextUrl.pathname}`);
      return new NextResponse(null, { status: 404 });
    }

    const destino = nextUrl.clone();
    destino.pathname = `/aprovacao/${pagina}/index.html`;
    console.log(`[Aprovacao] ${host}${caminho} -> ${pagina}`);
    return NextResponse.rewrite(destino);
  }

  if (nextUrl.pathname.toLowerCase().startsWith('/aprovacao')) {
    return new NextResponse(null, { status: 404 });
  }

  // Domínio cuja raiz deve abrir um funil, e não a página da raiz do projeto.
  // Vazio até o domínio novo existir.
  const RAIZ_DEDICADA: Record<string, string> = {};
  const destinoRaiz = RAIZ_DEDICADA[host];
  if (destinoRaiz && nextUrl.pathname === '/') {
    const destino = nextUrl.clone();
    destino.pathname = destinoRaiz;
    console.log(`[Rota] raiz de ${host} -> ${destinoRaiz} | ${url}`);
    return NextResponse.redirect(destino, { status: 307 });
  }

  // Esteira em HTML estático. Map, e não objeto: o primeiro segmento vem do
  // cliente, e num objeto /constructor/x acharia um método herdado.
  // Rewrite, não redirect: a URL não muda. A black em HTML evita a hidratação
  // do React devolver o href original e o botão perder a sessão da Digistore.
  const ESTEIRAS = new Map<string, Set<string>>();

  const APELIDOS: Record<string, string> = {
    thankyou: 'obrigado',
  };

  const ASSETS_ESTEIRA = new Set<string>();

  let caminhoEsteira: string;
  try {
    caminhoEsteira = decodeURIComponent(nextUrl.pathname).toLowerCase();
  } catch {
    return new NextResponse(null, { status: 404 });
  }

  if (ASSETS_ESTEIRA.has(caminhoEsteira)) {
    return NextResponse.next();
  }

  if (caminhoEsteira.startsWith('/black')) {
    console.log(`[Esteira] 404 em acesso direto: ${nextUrl.pathname}`);
    return new NextResponse(null, { status: 404 });
  }

  // Páginas legais: rewrite direto, sem cloaker. O revisor da Digistore chega
  // sem cookie e sem ?xcat=.
  const PAGINAS_LEGAIS: Record<string, string> = {};
  const arquivoLegal = PAGINAS_LEGAIS[caminhoEsteira.replace(/\/+$/, '')];
  if (arquivoLegal) {
    const destinoLegal = nextUrl.clone();
    destinoLegal.pathname = arquivoLegal;
    return NextResponse.rewrite(destinoLegal);
  }

  const [, funilEsteira, passoEsteira] =
    caminhoEsteira.replace(/\/+$/, '').match(/^\/([a-z]+)\/([a-z0-9-]+)$/) ?? [];

  if (funilEsteira && passoEsteira && ESTEIRAS.get(funilEsteira)?.has(passoEsteira)) {
    const idVisitaEsteira = req.cookies.get('visita_id')?.value || novoIdVisita();
    const cabecalhos = new Headers(req.headers);
    cabecalhos.delete('x-local-param');
    cabecalhos.set('x-visita-id', idVisitaEsteira);
    cabecalhos.set('x-url', url);
    cabecalhos.set('x-host', host);
    if (params.get('xtest')?.toLowerCase() === localTestParam.toLowerCase()) {
      cabecalhos.set('x-local-param', 'true');
    }

    const camada = await getUserLayer({ cks: req.cookies, hdrs: cabecalhos });
    const alvo = APELIDOS[passoEsteira] ?? passoEsteira;
    const destino = nextUrl.clone();
    destino.search = nextUrl.search;
    destino.pathname = camada === 3 ? `/black/${funilEsteira}/${alvo}.html` : `/${funilEsteira}/${alvo}/white`;

    console.log(`[Esteira] ${passoEsteira} | camada=${camada} -> ${destino.pathname}`);
    const resposta = NextResponse.rewrite(destino, { request: { headers: cabecalhos } });
    resposta.cookies.set({
      name: 'visita_id',
      value: idVisitaEsteira,
      path: '/',
      maxAge: 60 * 60 * 24,
      httpOnly: false,
    });
    return resposta;
  }

  const catParam = params.get('xcat') || params.get('cat') || '';
  const localParam = params.get('xtest') || '';
  const idVisita = req.cookies.get('visita_id')?.value || novoIdVisita();

  const requestHeaders = new Headers(req.headers);
  requestHeaders.delete('x-local-param');
  requestHeaders.delete('x-camada');
  requestHeaders.set('x-visita-id', idVisita);
  requestHeaders.set('x-url', url);
  requestHeaders.set('x-host', host);
  requestHeaders.set('x-params', params.toString());
  requestHeaders.set('x-cat-param', catParam);

  if (localParam.toLowerCase() === localTestParam.toLowerCase()) {
    requestHeaders.set('x-local-param', 'true');
  }

  const trackingKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'src', 'sck', 'fbclid', 'gclid'];
  let hasNewTracking = false;
  const trackingData: Record<string, string> = {};

  trackingKeys.forEach((key) => {
    const val = params.get(key);
    if (val) {
      trackingData[key] = val;
      hasNewTracking = true;
    }
  });

  if (trackingData.fbclid) {
    trackingData._em = String(Math.floor(Date.now() / 1000));
  }

  const validKey = Object.keys(paramList).find((key) => key.toLowerCase() === catParam.toLowerCase());

  if (validKey && chavesAposentadas.has(validKey)) {
    console.log(
      `[Xcat] chave aposentada ainda em uso: ${validKey} | url=${url} | ` +
        `ua=${(req.headers.get('User-Agent') || '?').slice(0, 80)}`
    );
  }

  if (catParam && validKey) {
    params.delete('cat');
    params.delete('xcat');
    const newUrl = req.nextUrl.clone();
    newUrl.search = params.toString();

    const response = NextResponse.redirect(newUrl, { status: 302 });
    response.cookies.set({
      name: 'visita_id',
      value: idVisita,
      path: '/',
      maxAge: 60 * 60 * 24,
      httpOnly: false,
    });
    response.cookies.set({
      name: 'xcat_valid',
      value: paramList[validKey],
      path: '/',
      maxAge: 60 * 60 * 72,
      httpOnly: false,
    });

    if (hasNewTracking) {
      response.cookies.set({
        name: 'tracking_params',
        value: new URLSearchParams(trackingData).toString(),
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
        httpOnly: false,
      });
    }

    return response;
  }

  const hasValidCookie = req.cookies.has('xcat_valid');
  const isValid = hasValidCookie || localParam.toLowerCase() === localTestParam.toLowerCase();
  requestHeaders.set('x-is-valid', isValid ? 'true' : 'false');

  // Porta de entrada em que a white é HTML estático e a black pode ser HTML
  // ou a página do Next.
  const QUIZ_PORTA = { rotulo: 'Quiz', white: '/white/quiz.html', black: '/black/quiz.html' };
  const BACK_PORTA = { rotulo: 'Back', white: '/white/quiz.html', black: '/black/backredirect.html' };
  const THANKS_PORTA = { rotulo: 'Obrigado', white: '/white/thanks.html', black: '/black/thanks.html' };
  const UP1_PORTA = { rotulo: 'Up1', white: '/white/thanks.html', black: '/black/up1.html' };
  const UP2_PORTA = { rotulo: 'Up2', white: '/white/thanks.html', black: '/black/up2.html' };
  const UP3_PORTA = { rotulo: 'Up3', white: '/white/thanks.html', black: '/black/up3.html' };
  const PORTAS: Record<string, { rotulo: string; white: string; black?: string }> = {
    '': QUIZ_PORTA,
    '/quiz': QUIZ_PORTA,
    '/backredirect': BACK_PORTA,
    '/thankyou': THANKS_PORTA,
    '/thanks': THANKS_PORTA,
    '/up1': UP1_PORTA,
    '/up2': UP2_PORTA,
    '/up3': UP3_PORTA,
  };
  for (let etapa = 1; etapa <= 23; etapa += 1) {
    PORTAS[`/quiz/e${etapa}`] = QUIZ_PORTA;
  }
  const caminhoSemBarra = caminhoEsteira.replace(/\/+$/, '');
  const porta = PORTAS[caminhoSemBarra];

  let response: NextResponse;

  if (porta) {
    const camada = await getUserLayer({ cks: req.cookies, hdrs: requestHeaders });

    if (camada !== 3) {
      const destinoWhite = nextUrl.clone();
      destinoWhite.pathname = porta.white;
      console.log(`[${porta.rotulo}] ${caminhoSemBarra || '/'} camada=${camada} -> ${destinoWhite.pathname}`);
      response = NextResponse.rewrite(destinoWhite, { request: { headers: requestHeaders } });
    } else if (porta.black) {
      const destinoBlack = nextUrl.clone();
      destinoBlack.pathname = porta.black;
      console.log(`[${porta.rotulo}] ${caminhoSemBarra || '/'} camada=3 -> ${porta.black}`);
      response = NextResponse.rewrite(destinoBlack, { request: { headers: requestHeaders } });
    } else {
      requestHeaders.set('x-camada', String(camada));
      if (nextUrl.pathname === caminhoSemBarra) {
        response = NextResponse.next({ request: { headers: requestHeaders } });
      } else {
        const destinoVsl = nextUrl.clone();
        destinoVsl.pathname = caminhoSemBarra || '/';
        console.log(`[${porta.rotulo}] caminho ${nextUrl.pathname} normalizado -> ${destinoVsl.pathname}`);
        response = NextResponse.rewrite(destinoVsl, { request: { headers: requestHeaders } });
      }
    }
  } else {
    response = NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  response.cookies.set({
    name: 'visita_id',
    value: idVisita,
    path: '/',
    maxAge: 60 * 60 * 24,
    httpOnly: false,
  });

  if (hasNewTracking) {
    response.cookies.set({
      name: 'tracking_params',
      value: new URLSearchParams(trackingData).toString(),
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
      httpOnly: false,
    });
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|icon.png).*)'],
};
