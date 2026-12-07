# Cloaker — como funciona

Documentação da filtragem de tráfego do projeto. Última revisão: 2026-08-02.

Arquivos envolvidos:

| arquivo | papel |
|---|---|
| `src/proxy.ts` | middleware do Next 16 (era `middleware.ts` nas versões antigas). Grava o cookie `tracking_params` e injeta headers (`x-url`, `x-host`, `x-local-param`) |
| `src/utils/get-user-layer.ts` | decide a camada do visitante (1, 2 ou 3) |
| `src/utils/browser-detector.ts` | `isBot()` e `isFacebookOrInstagramBrowser()` |
| `src/utils/browser-detector.test.ts` | testes das duas funções acima |
| `src/utils/is-suspicious-IP.ts` | checagem de VPN/proxy/datacenter (filtro 8, ativo) |
| `src/utils/is-suspicious-IP.test.ts` | testes da classificação de IP |

## As três camadas

`getUserLayer()` devolve um número, e **cada rota** decide o que mostrar:

| camada | quem cai aqui | o que vê |
|---|---|---|
| **1** | bots, crawlers, quem não tem o cookie de autorização | página **white** |
| **2** | desktop, idioma pt, países bloqueados (BR/RU/KP/IR) | página **white** |
| **3** | tráfego limpo (lead real de anúncio) | página **black** (oferta real) |

Padrão usado nas rotas:

```tsx
const userLayer = await getUserLayer({ cks, hdrs });
if (userLayer !== 3) {
  return <AlgumaWhitePage />;   // camadas 1 e 2
}
return <PaginaBlack />;          // camada 3
```

> ⚠️ Se uma rota **não** fizer essa checagem, ela serve a black para todo mundo.
> Hoje só o `/mason/back-redirect` está assim, por decisão consciente do dono do
> projeto. O `/sacred/back-redirect` **ganhou cloaker em 01/08**: era o único
> ponto cego do funil (sem log, porque era pré-renderizado) e servia o downsell
> de $14 para qualquer visitante. A mudança veio depois de um acesso direto por
> URL colada, com navegador/dispositivo não identificados e sem nenhuma passagem
> anterior pela VSL.

## Ordem dos filtros (`get-user-layer.ts`)

Executa de cima para baixo; o primeiro que casar decide.

| # | filtro | resultado | estado |
|---|---|---|---|
| 1 | **Bypass de teste** (`?xtest=<chave>`) | → camada **3** | ativo |
| 2 | Bot / crawler (`isBot`) | → camada 1 | ativo |
| 3 | Sem cookie `xcat_valid` | → camada 1 | ativo |
| 4 | Desktop (não-mobile) | → camada 2 | ativo |
| 5 | Idioma começa com `pt` | → camada 2 | ativo |
| 6 | País em BR, RU, KP, IR | → camada 2 | ativo |
| 7 | **Não** é navegador in-app do Facebook/Instagram | → camada 2 | 🟢 **ATIVO — só na entrada** |
| 8 | IP suspeito / VPN / datacenter | → camada 2 | 🟢 **ATIVO — só na entrada** |
| — | passou por tudo | → camada **3** | |

### Diagnosticando um acesso que foi para a white

Toda decisão do cloaker é registrada com o contexto do visitante:

```
[Cloaker] WHITE: Sem cookie de autorização (xcat_valid). | ip=1.2.3.4 | pais=US |
idioma=en-us | xcat_na_url=nao | url=https://www.iaearn.site/sacred?utm_source=FB | ua=Mozilla/5.0 (iPhone...
```

Na Vercel: **Logs** → buscar por `Cloaker`. Para achar um acesso específico,
cruze pelo horário com a sessão do Clarity, ou busque direto pelo IP.

**Achando um visitante específico do Clarity.** Toda visita ganha um código curto
(cookie `visita_id`, criado no `proxy.ts`). Ele aparece nos dois lados:

- no log da Vercel, como `visita=k3f9x2`
- na gravação do Clarity, como a etiqueta **`visita`** (em "Mais detalhes")

Pegue o código na sessão do Clarity e busque por ele nos Logs. Como o código
dura 24h e vale para a sessão inteira, a busca devolve **todas** as páginas por
onde a pessoa passou, na ordem — dá para ver o caminho completo dela no funil.

Isso existe porque o "ID de Usuário" do Clarity é gerado no navegador e o
servidor não tem acesso a ele; sem esse código, só dava para cruzar por horário.

O campo mais útil é o **`xcat_na_url`**: se vier `nao` numa white por falta de
cookie, o acesso chegou sem o parâmetro de autorização — foi link compartilhado,
reabertura pelo histórico (o middleware limpa o `xcat` da barra de endereço) ou
a URL do anúncio perdeu o parâmetro.

> Nas linhas **liberadas** o `xcat_na_url` é sempre `nao`, porque o middleware já
> removeu o parâmetro da URL antes de a página renderizar. O campo só é
> conclusivo quando a pessoa caiu na white por falta de cookie.

### Quando a etiqueta não aparece: usar o session_id do Digistore

Os upsells do sacred **redirecionam** para páginas na AtomicaT
(`iareviews.online/upsell-N-sacred`). Como cookie não atravessa domínio, uma
sessão do Clarity gravada **na AtomicaT não tem a etiqueta `visita`**.

O visitante, porém, passa pela nossa rota antes de ser redirecionado — e é lá
que fica o registro. A chave de busca nesse caso é o
**`digistore_upsell_session_id`**, que a Digistore anexa à URL e que aparece no
campo `url=` do log:

```
url=https://www.iaearn.site/sacred/upsell-4?digistore_upsell_session_id=1vb2kfgoyqia6qhihsvnjat-1&...
```

Busque nos Logs pela parte antes do hífen (`1vb2kfgoyqia6qhihsvnjat`) e virá o
percurso inteiro do comprador. O **sufixo numera a etapa**: `-1` no primeiro
upsell servido, `-2` no segundo, e assim por diante — dá para ver onde ele parou
e quanto tempo levou entre uma oferta e outra.

Esse parâmetro só existe **depois da compra do front**, então sua presença já
confirma que a pessoa comprou.

**Resumindo qual chave usar:**

| onde está o visitante | chave de busca |
|---|---|
| front/VSL (`iaearn.site`) | etiqueta `visita` do Clarity |
| back-end (`iareviews.online`, AtomicaT) | `digistore_upsell_session_id` |
| qualquer caso | o `ip=` do log |

> Cada visita gera **duas** linhas iguais, porque o Next executa
> `generateMetadata()` e a `Page()` e ambos chamam o cloaker. A Vercel agrupa
> as repetidas e mostra um contador ao lado da mensagem — não são dois
> visitantes.

### O bypass de teste

Adicione `?xtest=xSvEyAogeImhnTAP` na URL para ver a página black mesmo sendo
desktop/pt-BR. Usado para conferir o funil no localhost e em produção.

> ⚠️ **O bypass é o primeiro filtro, então fura até a checagem de bot.**
> Um bot que receba um link com o `xtest` veria a página black. O risco é baixo
> porque a chave é secreta — mas não divulgue esse link.

## `browser-detector.ts`

### `isBot(userAgent)` — **ATIVO em produção**

Verdadeiro para robôs. Organizado em blocos:

1. **Genéricos** — `bot`, `spider`, `crawler`, e automação (`headless`, `puppeteer`, `playwright`, `selenium`)
2. **Google sem "bot" no nome** — `mediapartners-google`, `google-inspectiontool`, `googleother`, `apis-google`, `google-extended`, `read-aloud`
3. **Buscadores e prévias de link** — `bingpreview`, `yandex`, `baiduspider`, `applebot`, `facebookexternalhit`, `whatsapp/`, `telegrambot`, `twitterbot`, `linkedinbot`, `discordbot`, `slackbot`, `pinterestbot`, `petalbot`
4. **Coleta de IA** — `gptbot`, `claudebot`, `perplexitybot`, `ccbot`, `bytespider`, `amazonbot`, `meta-externalagent`
5. **Espionagem de anúncio** — `adheart`, `dropispy`, `bigspy`, `poweradspy`, `anstrex`, `minea`, `adspy`, `adplexity`, `spyfu`, `semrush`, `ahrefs`, `similarweb`

⚠️ **Regra de ouro ao editar:** use o nome do **robô**, nunca a marca solta.
`pinterest` e `petal` sozinhos marcariam como bot quem navega **dentro** desses
apps (falso positivo = venda perdida). Por isso são `pinterestbot` e `petalbot`.
Pelo mesmo motivo `google` solto foi substituído pelos nomes específicos.

### `isFacebookOrInstagramBrowser(headers, url)` — usado pelo filtro 7 (ATIVO na entrada)

Responde: **o acesso veio de dentro do app do Facebook/Instagram?**
Usa pontuação, com o limiar em `MIN_SCORE_IN_APP`.

| sinal | pontos | força |
|---|---|---|
| User-Agent da Meta (`fban`, `fbav`, `fb_iab`, `iabmv`, `instagram`, `barcelona`) | +2 | **forte** — só existe dentro do app |
| `X-Requested-With` (`com.facebook.katana`, `.lite`, `.orca`, `com.instagram.android`, `.lite`, `.barcelona`) | +2 | **forte** — só existe dentro do app (Android) |
| Referer de `facebook.com` / `instagram.com` / `threads.net` | +1 | fraco — pode vir de aba comum |
| `fbclid` ou `igshid` na URL | +1 | fraco — sobrevive a copiar/colar o link |

**O limiar muda o significado do filtro:**

- `MIN_SCORE_IN_APP = 1` → responde *"veio de anúncio da Meta?"*.
  Como **todo** clique em anúncio carrega `fbclid`, passa também quem abriu no
  Chrome/Safari. Mais permissivo.
- `MIN_SCORE_IN_APP = 2` → responde *"está dentro do app?"* (**valor atual**).
  Exige um sinal forte. Quem clicou no anúncio mas abriu no Chrome/Safari é
  barrado.

## O filtro 7 vale só nas páginas de entrada

Desde 2026-07-31 o filtro 7 está **ativo**, mas com escopo limitado:

| tipo de página | filtro 7 |
|---|---|
| **porta de entrada** — a primeira página que o anúncio abre (`/`, `/sacred`, `/mason`, `/agnel`) | **aplica** |
| VSL de funil com pressel (`/mason/vsl`, `/agnel/vsl`) — é o passo 2 | **não aplica** |
| back-redirect — só se chega por ele pelo botão voltar da VSL | **não aplica** |
| upsell e thankyou | **não aplica** |

> ⚠️ **Regra geral: o filtro vale só na porta de entrada.** Aplicá-lo em passos
> seguintes produz o pior cenário possível — a pessoa passa na entrada e é
> barrada no passo 2, depois de o clique já ter sido pago.
>
> Isso aconteceu em produção (visita `284v4b1p`, 31/07 23:39): o visitante
> passou em `/mason` e foi barrado 11 s depois em `/mason/vsl`. Causa: o
> referer da Meta vale +1 e **some na navegação interna**, derrubando a
> pontuação de 2 para 1.
>
> Note que `/sacred` **não** entra na isenção: lá a VSL É a porta de entrada.

A regra está no próprio `get-user-layer.ts`, lendo o pathname do header `x-url`:

```ts
const isPosCompra = /\/upsell|\/thankyou/.test(pathname);
if (!isPosCompra) { /* aplica o filtro 7 */ }
```

**Por que os upsells ficam de fora.** Só se chega neles depois de comprar, ou
seja, é cliente real e aprovado — o espião chega pela entrada, que é onde a
proteção importa. E existe um risco concreto: se o comprador voltar do checkout
fora do navegador do app (checkout em aba externa, pagamento por app de banco,
Apple Pay), o filtro o mandaria para a white e ele **não veria mais nenhuma
oferta** — perda de receita no ponto mais caro do funil.

⚠️ **Todo o tráfego dos funis vem da Meta.** Essa é a premissa que sustenta ligar
o filtro na entrada. Se um dia entrar tráfego de Google Ads, e-mail ou orgânico,
esse tráfego passará a ver a white — reveja este filtro antes.

### Como desligar, se precisar

Envolva o bloco do filtro 7 em `/* */` no `get-user-layer.ts`. Efeito imediato no
próximo deploy.

## Filtro 8 — VPN / proxy / datacenter

Pega VPN, proxy, Tor e IP de datacenter (AWS, Google Cloud, DigitalOcean,
Hetzner, OVH…). É **mais robusto que os filtros de header**: cabeçalho qualquer
um forja de graça, IP não — precisa realmente rotear o tráfego por uma conexão
residencial ou móvel.

### Estado atual: 🟢 bloqueando (desde 02/08/2026)

```ts
const FILTRO_8_APENAS_LOG = false;   // em get-user-layer.ts
```

A chave `PROXYCHECK_API_KEY` **já está configurada** na Vercel (Production e
Preview). Sem ela a checagem devolveria `false` e o filtro não faria nada.

Assim como o filtro 7, só roda nas **páginas de entrada** — evita a latência da
chamada de API nos upsells e não arrisca barrar quem já comprou.

#### A evidência que justificou ligar

50 avaliações consecutivas de tráfego real (01:40–02:34 de 02/08), cruzando o
veredito do proxycheck com o do cloaker:

| resultado | quantidade | quem era |
|---|---|---|
| aprovado → BLACK | 48 | T-Mobile, Charter, Comcast, AT&T, Verizon, Starlink, Hughes, Cable One, Suddenlink, Frontier |
| reprovado → BLACK | 2 | **Amazon AWS, tipo VPN** — entravam porque o filtro era só observação |

**Zero falso positivo.** Nenhuma operadora ou banda larga residencial foi
reprovada. Starlink passou, o que era um risco real (satélite podia ser lido
como hosting).

Os dois reprovados são o ponto central:

```
02:31  visita=2o5l6b5m  ip=15.220.4.29   Amazon AWS  VPN  inapp=forte
02:06  visita=0z5v276b  ip=15.181.49.85  Amazon AWS  VPN  inapp=forte
```

Ambos com `inapp=forte`, ou seja **User-Agent da Meta perfeitamente forjado**.
Os filtros 1 a 7 são todos de cabeçalho, e cabeçalho se forja de graça — os dois
passaram por todos. Só o IP denunciou. Era scraper de nuvem vendo a oferta real.

É esse o papel do filtro 8: fechar o que o forjador de header consegue abrir.

### Como configurar a chave

1. Criar conta em **proxycheck.io** (tem plano gratuito com limite diário)
2. Na Vercel: **Settings → Environment Variables**
3. Nome `PROXYCHECK_API_KEY`, valor = a chave; marcar Production
4. Fazer um redeploy para a variável valer

Para desenvolvimento local, criar um `.env.local` com
`PROXYCHECK_API_KEY=suachave` (o arquivo **não** deve ir para o git).

### Como voltar para observação, se der problema

Trocar `FILTRO_8_APENAS_LOG` para `true` e publicar. Ele volta a registrar sem
bloquear, e aí dá para conferir quem estava sendo reprovado.

**Sinal de alerta:** operadora de celular ou banda larga residencial aparecendo
como `REPROVADO`. Se isso acontecer, é falso positivo — ajustar o padrão
`DATACENTER` em `is-suspicious-IP.ts` antes de religar.

### Como auditar o filtro (vale a qualquer momento)

1. Nos logs da Vercel, procurar `[ProxyCheck]` — ele registra **toda**
   avaliação, aprovada ou não:

   ```
   [ProxyCheck] ok        | ip=... | provedor=T-Mobile USA | tipo=Residential | pais=US
   [ProxyCheck] REPROVADO | ip=... | provedor=Amazon.com   | tipo=Hosting     | pais=US | motivo=datacenter: Amazon.com
   ```

   As linhas `ok` são tão importantes quanto as `REPROVADO`: são elas que mostram
   quais operadoras os compradores reais usam, e portanto se o padrão
   `DATACENTER` está causando falso positivo.
2. Conferir o `provedor=` de cada linha `REPROVADO`. Só deveria aparecer nuvem
   (Amazon, Google, DigitalOcean, Hetzner, OVH) ou VPN declarada.

⚠️ **Por que auditar mesmo com o filtro ligado.** O tráfego do funil é 100%
móvel, e operadora de celular às vezes é classificada errado como "hosting"
pelas bases de reputação. Um falso positivo aqui derruba comprador real, e o
log é o único lugar onde isso aparece.

### Proteções contra falha

- **Timeout de 1,5s** na chamada. Sem isso, uma API lenta seguraria o
  carregamento de **toda** página do funil.
- **Cache de 10 min por IP**, para não repetir a chamada na mesma sessão.
- **Falha sempre libera**: timeout, rede fora, cota estourada, JSON inválido —
  em todos os casos devolve `false`. Nunca deixar a checagem derrubar venda.

## Rodando os testes

```bash
npx tsx src/utils/browser-detector.test.ts
npx tsx src/utils/is-suspicious-IP.test.ts
```

Cobre os apps da Meta (iOS/Android/Lite), navegadores comuns que **não** podem ser
confundidos com in-app, robôs conhecidos e usuários reais que **não** podem ser
marcados como bot. Sai com erro se algum caso falhar.

Vale rodar sempre que mexer no `browser-detector.ts` — é barato e evita o pior
tipo de bug aqui, que é o **falso positivo silencioso**: um comprador real
marcado como bot vê a white, não compra, e nada denuncia isso nos logs.

## Teste manual pelo terminal

```bash
# deve mostrar a white (bot)
curl -s -A "Googlebot/2.1" http://localhost:3000/sacred | grep -c "vturb-smartplayer"

# deve mostrar a black (bypass de teste)
curl -s "http://localhost:3000/sacred?xtest=xSvEyAogeImhnTAP" | grep -c "vturb-smartplayer"
```

## Histórico

- **2026-08-03** — Filtro 8 ganha o padrão `PLATAFORMA_ANUNCIO`. A visita
  `6h4n081a` chegou na oferta preta vinda de `173.252.95.0`, rede da própria
  Meta: o proxycheck devolveu `tipo=Business` (não hosting nem VPN), o
  User-Agent era Chrome genérico de Android sem marcador de robô, e o filtro 7
  passou somando referer + fbclid (`inapp=fraco(2)`). Atravessou os oito
  filtros. A regra que fecha: plataforma de anúncio não vende internet para
  consumidor, então IP registrado como rede dela nunca é comprador. Cuidado
  documentado nos testes: `Google LLC` barra, `Google Fiber` passa.

- **2026-08-02** — Filtro 8 promovido de observação para **bloqueio**
  (`FILTRO_8_APENAS_LOG = false`). Evidência: 50 avaliações consecutivas de
  tráfego real, 48 aprovadas (todas operadora/banda larga americana, incluindo
  Starlink) e 2 reprovadas, ambas Amazon AWS tipo VPN — e ambas estavam
  **entrando no BLACK** com `inapp=forte`, ou seja User-Agent da Meta forjado.
  Zero falso positivo. Confirma o motivo de o filtro existir: os filtros 1 a 7
  são todos de cabeçalho, e cabeçalho se forja de graça.

- **2026-07-31 (3)** — Filtro 8 reescrito e ligado em **modo observação** (não
  bloqueia): timeout de 1,5s, cache por IP, detecção de datacenter por provedor,
  e classificação extraída para função pura com 31 testes. Segue inerte até
  existir `PROXYCHECK_API_KEY`. Chave do bypass `xtest` rotacionada.

- **2026-07-31 (2)** — Filtro 7 **ativado**, com escopo restrito às páginas de
  entrada (upsell e thankyou isentos). Premissa: todo o tráfego dos funis vem da
  Meta. Vale para os 4 funis, já que o `getUserLayer` é compartilhado (28 rotas).

- **2026-07-31** — `isBot` reforçado: automação (headless/puppeteer/playwright/selenium)
  e mais ferramentas de espionagem (bigspy, anstrex, adplexity, minea…); `google`
  solto trocado pelos nomes específicos. `isFacebookOrInstagramBrowser` ganhou
  Facebook/Instagram Lite, Messenger e Threads, e o limiar virou constante
  (`MIN_SCORE_IN_APP = 2`). Filtro 7 **continua desativado**. Testes adicionados.
