/* Monta o HTML de cada página no build. */
import { esc, icon, waUrl, bannerPicture, thumbPicture, productCard, productPicture, productHref, priceHTML, emBreveHTML, pad2, fotoSrc, msgProduto } from './templates.js';
import { grupos, painelHTML, ativosHTML, ordemHTML, opcoesOrdem, ordenar, contagem } from './catalogo.js';
import { politicas } from '../dados/politicas.js';

const ANO = new Date().getFullYear();
export const SPEC_RULES = '{"prefetch":[{"where":{"href_matches":"/*/"},"eagerness":"moderate"}]}';
export const HEAD_SCRIPT = `(function(d){var c=d.documentElement,n=navigator,m=window.matchMedia;c.className='js';
if((n.connection&&n.connection.saveData)||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(m&&m('(prefers-reduced-motion: reduce)').matches))c.className+=' lite';
var h=location.hash;if(/^#\\/[a-z-]+/.test(h)){var k=h.slice(2).split('/')[0];if(k)location.replace('/'+k+'/');}})(document);`;

export function criarPaginas({ LOJA, CAT_CFG, dados, assets, modo }) {
  const { categorias, produtos } = dados;
  const cats = Object.fromEntries(categorias.map((c) => [c.id, c]));
  const U = LOJA.unidade;
  const WA = LOJA.whatsapp.numero;
  const DEMO = modo !== 'publico';
  const wa = (msg = LOJA.whatsapp.mensagemPadrao) => waUrl(WA, msg);
  const enderecoLinha = [U.logradouro && [U.logradouro, U.numero].filter(Boolean).join(', '), U.nome, U.referencia].filter(Boolean).join(' · ');
  const ASSIST = { id: 'assistencia-tecnica', nome: 'Assistência técnica', titulo: 'Assistência técnica', banner: LOJA.assistencia.banner, alt: LOJA.assistencia.alt, foco: LOJA.assistencia.foco };
  const POL = politicas(LOJA, {
    esc,
    p: (t) => `<p>${t}</p>`,
    ul: (l) => `<ul class="ticks">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`,
    a: (href, t) => `<a href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a>`,
    wa: (t) => `<a href="${wa()}" target="_blank" rel="noopener" data-wa="politica">${esc(t)}</a>`
  });
  const consentimento = LOJA.privacidade.tecnologias.some((t) => t.categoria !== 'necessario');
  const dataRev = LOJA.politicas.dataRevisao.split('-').reverse().join('/');

  /* ---------------- <head> ---------------- */
  function head({ title, description, path, jsonld, preload = '', noindex = false, type = 'website', image }) {
    const url = LOJA.site + path;
    const robots = DEMO || noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
    return `<!DOCTYPE html>
<html lang="pt-BR" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#151517">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(LOJA.nome)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image || LOJA.site + '/og.jpg'}">
${image ? '' : '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin>
${preload}<link rel="stylesheet" href="${assets.css}">
<script>${HEAD_SCRIPT}</script>
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>
<script type="speculationrules">${SPEC_RULES}</script>
</head>`;
  }

  /* ---------------- dados estruturados ---------------- */
  const storeLd = {
    '@type': 'ElectronicsStore',
    '@id': `${LOJA.site}/#loja`,
    name: LOJA.nome,
    ...(LOJA.empresa.razaoSocial ? { legalName: LOJA.empresa.razaoSocial } : {}),
    ...(LOJA.empresa.cnpj ? { taxID: LOJA.empresa.cnpj } : {}),
    ...(LOJA.empresa.email ? { email: LOJA.empresa.email } : {}),
    url: LOJA.site + '/',
    image: `${LOJA.site}/og.jpg`,
    logo: `${LOJA.site}/icon-512.png`,
    telephone: '+' + WA,
    description: 'Acessórios para celular, fones, caixas de som, smartwatches, perfumes e assistência técnica de celular, notebook e computador.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: enderecoLinha,
      addressLocality: U.cidade || U.bairro,
      addressRegion: U.estado,
      ...(U.cep ? { postalCode: U.cep } : {}),
      addressCountry: 'BR'
    },
    openingHoursSpecification: U.horarios.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.dias.map((d) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]),
      opens: h.abre, closes: h.fecha
    })),
    hasMap: U.mapa,
    sameAs: [LOJA.instagram.url]
  };
  const crumbsLd = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: LOJA.site + path })) });
  const productLd = (p) => (p.demo || !(p.preco || p.precoMin)) ? null : {
    '@type': 'Product',
    name: p.nome,
    url: LOJA.site + productHref(p),
    ...(p.marca ? { brand: { '@type': 'Brand', name: p.marca } } : {}),
    ...(p.modelo ? { model: p.modelo } : {}),
    ...(p.codigo ? { sku: p.codigo } : {}),
    ...(p.descricao ? { description: p.descricao } : {}),
    ...(p.fotos.length ? { image: p.fotos.map((f) => LOJA.site + fotoSrc(f, 800)) } : {}),
    offers: {
      '@type': 'Offer', priceCurrency: 'BRL', price: (p.preco || p.precoMin).toFixed(2), url: LOJA.site + productHref(p),
      ...(p.disponivel !== null ? { availability: p.disponivel ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } : {}),
      seller: { '@id': `${LOJA.site}/#loja` }
    }
  };

  /* ---------------- cabeçalho e navegação ---------------- */
  const logo = (cls = '') => `<img class="${cls}" src="/assets/img/m/logo-64.webp" srcset="/assets/img/m/logo-64.webp 1x, /assets/img/m/logo-128.webp 2x" width="87" height="64" alt="Júnior Tech">`;
  const thumbImg = (id) => `<img src="/assets/img/b/cat-${id}-t-360.webp" alt="" width="360" height="450" loading="lazy" decoding="async">`;

  const catLinks = (atual) => categorias.map((c, i) =>
    `<a class="cp-item" href="/${c.id}/"${c.id === atual ? ' aria-current="page"' : ''}>` +
    `<span class="cp-thumb">${c.banner ? thumbImg(c.id) : ''}</span>` +
    `<span class="cp-name"><span class="mono">${pad2(i + 1)}</span>${esc(c.nome)}</span>${icon('arrow', 'ico cp-go')}</a>`).join('');

  const flag = modo === 'teste'
    ? '<p class="env-flag env-teste" role="note">Ambiente de teste · produtos fictícios · não publicar</p>'
    : modo === 'demo' ? '<p class="env-flag" role="note"><span class="env-dot" aria-hidden="true"></span>Catálogo demonstrativo · nomes, preços e fotos ilustrativos</p>' : '';

  function header(atual) {
    return `<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="hdr" id="hdr">
  <div class="hdr-bar">
    <a class="hdr-logo" href="/" aria-label="Júnior Tech, página inicial">${logo()}</a>
    <nav class="hdr-nav" aria-label="Principal">
      <button class="hdr-link" type="button" id="catBtn" aria-expanded="false" aria-controls="catPanel">Categorias ${icon('down', 'ico ico-sm')}</button>
      <a class="hdr-link" href="/assistencia-tecnica/"${atual === 'assistencia' ? ' aria-current="page"' : ''}>Assistência técnica</a>
      <a class="hdr-link hdr-link-store" href="/#loja">Loja</a>
    </nav>
    <form class="search" id="searchForm" action="/" role="search">
      <label class="sr-only" for="q">Buscar produtos e categorias</label>
      ${icon('search')}
      <input id="q" name="q" type="search" placeholder="Buscar produtos e categorias" autocomplete="off" enterkeyhint="search" maxlength="80"
        role="combobox" aria-expanded="false" aria-controls="sugg" aria-autocomplete="list">
      <div class="sugg" id="sugg" role="listbox" aria-label="Sugestões" hidden></div>
    </form>
    <a class="hdr-icon" href="${wa()}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp" data-wa="header">${icon('wa')}</a>
    <button class="hdr-bag" type="button" data-open-cart aria-controls="cart" aria-expanded="false">
      ${icon('bag')}<span class="hdr-bag-text">Sacola</span><span class="bag-count" data-count hidden>0</span><span class="sr-only" data-count-label>, vazia</span>
    </button>
  </div>
</header>

<div class="panel catpanel" id="catPanel" role="dialog" aria-modal="false" aria-label="Categorias" hidden>
  <div class="sheet-head"><p class="sheet-title">Categorias</p><button class="icon-btn" type="button" data-close aria-label="Fechar categorias">${icon('close')}</button></div>
  <nav class="cp-list" aria-label="Categorias">${catLinks(atual)}</nav>
  <a class="cp-extra" href="/assistencia-tecnica/"><span class="cp-thumb">${thumbImg(ASSIST.id)}</span><span>Assistência técnica</span>${icon('arrow', 'ico cp-go')}</a>
</div>

<div class="panel searchsheet" id="searchSheet" role="dialog" aria-modal="true" aria-label="Buscar" hidden>
  <form class="search search-sheet-form" id="searchForm2" action="/" role="search">
    <label class="sr-only" for="q2">Buscar produtos e categorias</label>
    ${icon('search')}
    <input id="q2" name="q" type="search" placeholder="Buscar produtos e categorias" autocomplete="off" enterkeyhint="search" maxlength="80"
      role="combobox" aria-expanded="false" aria-controls="sugg2" aria-autocomplete="list">
    <button class="icon-btn" type="button" data-close aria-label="Fechar busca">${icon('close')}</button>
  </form>
  <div class="sugg sugg-sheet" id="sugg2" role="listbox" aria-label="Sugestões"></div>
</div>`;
  }

  const tabbar = (atual) => `<nav class="tabbar" aria-label="Navegação rápida">
  <a class="tab" href="/"${atual === 'inicio' ? ' aria-current="page"' : ''}>${icon('home')}<span>Início</span></a>
  <button class="tab" type="button" data-open-cats aria-controls="catPanel" aria-expanded="false">${icon('grid')}<span>Categorias</span></button>
  <button class="tab" type="button" data-open-search aria-controls="searchSheet" aria-expanded="false">${icon('search')}<span>Buscar</span></button>
  <button class="tab" type="button" data-open-cart aria-controls="cart" aria-expanded="false">${icon('bag')}<span>Sacola</span><span class="bag-count" data-count hidden>0</span></button>
</nav>`;

  /* ---------------- sacola, escolha rápida, avisos ---------------- */
  const consentCats = ['preferencias', 'analise', 'marketing'].filter((k) => LOJA.privacidade.tecnologias.some((t) => t.categoria === k));
  const overlays = `<div class="scrim" id="scrim" hidden></div>
<aside class="panel cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cartTitle" hidden>
  <div class="sheet-head">
    <h2 class="sheet-title" id="cartTitle">Sacola <span class="mono" id="cartHeadCount"></span></h2>
    <button class="icon-btn" type="button" data-close aria-label="Fechar sacola">${icon('close')}</button>
  </div>
  <div class="cart-body" id="cartBody"></div>
  <div class="cart-foot" id="cartFoot" hidden>
    <dl class="cart-sum" id="cartSum"></dl>
    <a class="btn btn-accent btn-block" id="cartSend" href="#" target="_blank" rel="noopener">${icon('wa')}<span>Finalizar pelo WhatsApp</span></a>
    <p class="fine">Pagamento e disponibilidade serão confirmados pelo atendimento.</p>
  </div>
</aside>
<div class="panel qv" id="qv" role="dialog" aria-modal="true" aria-labelledby="qvTitle" hidden></div>
${modo === 'demo' ? `<div class="panel preview" id="preview" role="dialog" aria-modal="true" aria-labelledby="previewTitle" hidden>
  <div class="sheet-head"><h2 class="sheet-title" id="previewTitle">Prévia da mensagem</h2><button class="icon-btn" type="button" data-close aria-label="Fechar prévia">${icon('close')}</button></div>
  <p class="preview-note">Modo demonstrativo: o pedido <b>não</b> é enviado ao WhatsApp da loja. Esta é a mensagem que o cliente enviaria.</p>
  <pre class="preview-msg" id="previewMsg" tabindex="0"></pre>
  <div class="preview-foot"><button type="button" class="btn btn-dark" id="previewCopy">${icon('copy')}<span>Copiar mensagem</span></button></div>
</div>` : ''}
${consentimento ? `<div class="consent" id="consent" role="region" aria-label="Preferências de cookies" hidden>
  <p class="consent-text">Usamos cookies opcionais somente com a sua autorização. <a href="/privacidade/">Saiba mais</a></p>
  <div class="consent-opts" id="consentOpts" hidden>${consentCats.map((k) => `<label class="toggle"><input type="checkbox" data-consent="${k}">${{ preferencias: 'Preferências', analise: 'Análise', marketing: 'Marketing' }[k]}</label>`).join('')}</div>
  <div class="consent-btns"><button type="button" class="btn btn-dark" data-consent-act="aceitar">Aceitar todos</button><button type="button" class="btn btn-dark" data-consent-act="recusar">Recusar não essenciais</button><button type="button" class="btn btn-line" data-consent-act="personalizar">Personalizar</button><button type="button" class="btn btn-line" data-consent-act="salvar" hidden>Salvar escolhas</button></div>
</div>` : ''}
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  /* ---------------- rodapé ---------------- */
  const fgroup = (titulo, corpo, cls = '') => `<details class="fg ${cls}" open><summary class="mono">${esc(titulo)}${icon('down', 'ico ico-sm')}</summary><div class="fg-body">${corpo}</div></details>`;
  const footer = `<footer class="ftr">
  <div class="ftr-card">
    <div class="ftr-grid">
      <div class="fg-brand">
        <a class="ftr-logo-link" href="/" aria-label="Júnior Tech, página inicial">${logo('ftr-logo')}</a>
        <p class="ftr-about">Acessórios para celular e assistência técnica de celular, notebook e computador.</p>
        <div class="ftr-social">
          <a class="ftr-pill" href="${wa()}" target="_blank" rel="noopener" data-wa="rodape">${icon('wa')}<span>${esc(LOJA.whatsapp.exibicao)}</span></a>
          <a class="ftr-pill" href="${LOJA.instagram.url}" target="_blank" rel="noopener">${icon('ig')}<span>@${esc(LOJA.instagram.usuario)}</span></a>
        </div>
      </div>
      ${fgroup('Atendimento', `<ul>
        <li><a href="/assistencia-tecnica/">Assistência técnica</a></li>
        <li><a href="/formas-de-pagamento/">Formas de pagamento</a></li>
        <li><a href="/garantia/">Garantia</a></li>
        <li><a href="/trocas-e-devolucoes/">Trocas e devoluções</a></li>
      </ul>`)}
      ${fgroup('Informações legais', `<ul>
        <li><a href="/termos/">Termos e condições</a></li>
        <li><a href="/privacidade/">Política de Privacidade</a></li>
        ${consentimento ? '<li><button type="button" class="ftr-linkbtn" data-consent-open>Preferências de cookies</button></li>' : ''}
        <li><a href="/empresa/">Dados da empresa</a></li>
      </ul>`)}
    </div>
    <div class="ftr-loc">
      <p>${icon('pin', 'ico ico-sm')}<span><b>${esc(U.nome)}</b>${U.referencia ? ` · ${esc(U.referencia)}` : ''}</span></p>
      <p>${icon('clock', 'ico ico-sm')}<span>${esc(U.horarioTexto)}</span></p>
      <a class="ftr-map" href="${U.mapa}" target="_blank" rel="noopener">Como chegar ${icon('arrow', 'ico ico-sm')}</a>
    </div>
    <div class="ftr-bottom">
      <p>© ${ANO} ${esc(LOJA.empresa.nomeFantasia)}${LOJA.empresa.cnpj ? ` · CNPJ ${esc(LOJA.empresa.cnpj)}` : ''}</p>
      <p>Desenvolvimento e direção criativa: <a href="https://results.ag" target="_blank" rel="noopener">Results.ag</a></p>
    </div>
  </div>
</footer>`;

  const appData = `<script id="horario" type="application/json">${JSON.stringify({ h: U.horarios, tz: U.fusoHorario })}</script>`;
  const scripts = `${appData}\n<script src="${assets.js}" defer></script>`;
  const page = (attrs, atual, main) => `\n<body ${attrs}>\n${header(atual)}\n${flag}\n${main}\n${footer}\n${tabbar(atual)}\n${overlays}\n${scripts}\n</body>\n</html>`;
  const crumbsHTML = (list, cls = '') => `<nav class="crumbs mono ${cls}" aria-label="Você está em">${list.map(([n, h], i) => i === list.length - 1
    ? `<span aria-current="page">${esc(n)}</span>` : `<a href="${h}">${esc(n)}</a><span aria-hidden="true">/</span>`).join('')}</nav>`;
  const bannerPreload = (c) => c.banner
    ? `<link rel="preload" as="image" type="image/avif" media="(min-width: 768px)" imagesrcset="/assets/img/b/${c.banner}-800.avif 800w, /assets/img/b/${c.banner}-1280.avif 1280w, /assets/img/b/${c.banner}-2000.avif 2000w" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" type="image/avif" media="(max-width: 767px)" imagesrcset="/assets/img/b/cat-${c.id}-m-480.avif 480w, /assets/img/b/cat-${c.id}-m-800.avif 800w" imagesizes="100vw" fetchpriority="high">\n` : '';

  /* ---------------- blocos de conteúdo ---------------- */
  function categoryTiles(excluir, { assist = false } = {}) {
    const list = categorias.filter((c) => c.id !== excluir);
    const tile = (c, n, href) => `<a class="ct" href="${href}">` +
      `<span class="ct-media">${c.banner ? thumbPicture(c) : `<span class="ct-word" aria-hidden="true">${esc(c.nome)}</span>`}</span>` +
      `<span class="ct-label"><span class="mono">${n}</span><b>${esc(c.nome)}</b>${icon('arrow', 'ico ct-go')}</span></a>`;
    return list.map((c, i) => tile(c, pad2(i + 1), `/${c.id}/`)).join('') + (assist ? tile(ASSIST, icon('tool', 'ico ico-sm'), '/assistencia-tecnica/') : '');
  }

  function catalogo({ cat, titulo }) {
    const base = produtos.filter((p) => !cat || p.cat === cat.id);
    const vazio = !base.length;
    const gs = vazio ? [] : grupos(base, { pageCat: cat && cat.id, cats, rotulos: CAT_CFG.rotulosFiltros });
    const ord = vazio ? [] : opcoesOrdem(base);
    const lista = ordenar(base, 'relevancia', cats);
    const grid = vazio ? emBreveHTML(cat, WA) : `<div class="grid">${lista.slice(0, dados.porPagina).map((p, i) => productCard(p, cats, i)).join('')}</div>`;
    const temFiltros = gs.length > 0;
    return `<section class="catalog" id="produtos" aria-labelledby="catalogTitle" data-cat="${cat ? cat.id : ''}">
  <div class="wrap">
    <div class="sec-head${cat ? ' sec-head-tight' : ''}">
      <h2 class="sec-title${cat ? ' sr-only' : ''}" id="catalogTitle">${esc(titulo)}</h2>
      <p class="mono sec-count" id="resultCount" aria-live="polite">${vazio ? '' : contagem(base.length)}</p>
    </div>
    <div class="cat-layout${temFiltros ? ' has-filters' : ''}" id="catLayout">
      <aside class="filters" id="filtros" aria-label="Filtros" data-persist${temFiltros ? '' : ' hidden'}>
        <div class="sheet-head filters-head"><p class="sheet-title">Filtros</p><button class="icon-btn" type="button" data-close aria-label="Fechar filtros">${icon('close')}</button></div>
        <div class="filters-body" id="filtrosBody">${painelHTML(gs, {}, base)}</div>
        <div class="filters-foot"><button type="button" class="btn btn-line" data-clear-f>Limpar</button><button type="button" class="btn btn-dark" data-close id="filtrosVer">Ver ${contagem(base.length)}</button></div>
      </aside>
      <div class="cat-main">
        <div class="toolbar" id="toolbar"${vazio ? ' hidden' : ''}>
          <button type="button" class="chip filters-btn" data-open-filters aria-controls="filtros" aria-expanded="false"${temFiltros ? '' : ' hidden'}>${icon('filter', 'ico ico-sm')}Filtros<span class="chip-n" data-fcount hidden></span></button>
          <div class="ftags" id="ftags">${ativosHTML(gs, {})}</div>
          ${ordemHTML(ord, 'relevancia')}
        </div>
        <div id="catalogBody">${grid}</div>
        <div class="more-wrap"><button class="btn btn-line" type="button" id="moreBtn"${base.length > dados.porPagina ? '' : ' hidden'}>Mostrar mais produtos</button></div>
      </div>
    </div>
  </div>
</section>`;
  }

  const servicos = `<section class="svc" id="assistencia" aria-labelledby="svcTitle">
  <div class="svc-card">
    <div class="svc-intro">
      <p class="mono eyebrow">Assistência técnica</p>
      <h2 class="svc-title" id="svcTitle">Reparo de celular, notebook e computador.</h2>
      <p class="svc-lead">Conte o que aconteceu com o aparelho e receba o orçamento pelo WhatsApp.</p>
      <div class="svc-lists">
        ${LOJA.assistencia.aparelhos.map((a) => `<div class="svc-list"><h3 class="mono">${esc(a.nome)}</h3><ul>${a.servicos.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('')}
      </div>
    </div>
    <form class="svc-form" id="svcForm" novalidate>
      <p class="svc-form-title">Solicitar orçamento</p>
      <fieldset class="seg">
        <legend>Aparelho</legend>
        <div class="seg-track">${LOJA.assistencia.aparelhos.map((a, i) => `<label class="seg-opt"><input type="radio" name="aparelho" value="${esc(a.id)}"${i === 0 ? ' checked' : ''}><span>${esc(a.nome)}</span></label>`).join('')}</div>
      </fieldset>
      <label class="field"><span>Marca e modelo</span><input name="modelo" type="text" maxlength="80" placeholder="Ex.: marca e modelo do aparelho" autocomplete="off"></label>
      <label class="field"><span>Serviço</span>
        <select name="servico" id="svcServico">
          ${LOJA.assistencia.aparelhos[0].servicos.map((s) => `<option>${esc(s)}</option>`).join('')}
          <option value="">Outro / não sei</option>
        </select>
      </label>
      <label class="field"><span>Descreva o problema</span><textarea name="problema" rows="3" maxlength="500" placeholder="O que está acontecendo com o aparelho?"></textarea></label>
      <p class="field-error" id="svcError" role="alert" hidden></p>
      <button class="btn btn-accent btn-block" type="submit">${icon('wa')}<span>Solicitar orçamento pelo WhatsApp</span></button>
      <p class="fine">Você revisa a mensagem no WhatsApp antes de enviar. Nenhum dado é enviado ao site.</p>
    </form>
  </div>
</section>`;

  const futuro = (titulo, itens, render) => itens && itens.length
    ? `<div class="store-extra"><h3 class="mono">${esc(titulo)}</h3>${render(itens)}</div>` : '';

  const loja = `<section class="store" id="loja" aria-labelledby="storeTitle">
  <div class="wrap store-grid">
    <figure class="store-media" id="storeMedia">
      <picture>
        <source type="image/avif" srcset="/assets/img/m/${U.foto}-480.avif 480w, /assets/img/m/${U.foto}-720.avif 720w" sizes="(min-width: 1024px) 460px, (min-width: 768px) 45vw, 100vw">
        <source type="image/webp" srcset="/assets/img/m/${U.foto}-480.webp 480w, /assets/img/m/${U.foto}-720.webp 720w" sizes="(min-width: 1024px) 460px, (min-width: 768px) 45vw, 100vw">
        <img src="/assets/img/m/${U.foto}-480.webp" alt="${esc(U.fotoAlt)}" width="720" height="900" loading="lazy" decoding="async">
      </picture>
      ${U.video ? `<button class="store-play" type="button" data-video="${esc(U.video)}">${icon('play')}<span>${esc(U.videoLegenda)}</span></button>` : ''}
    </figure>
    <div class="store-info">
      <p class="mono eyebrow">Loja física</p>
      <h2 class="store-title" id="storeTitle">${esc(U.nome)}</h2>
      <ul class="store-rows">
        ${U.referencia ? `<li>${icon('pin')}<span>${esc(U.referencia)}</span></li>` : ''}
        <li>${icon('clock')}<span>${esc(U.horarioTexto)} <span class="status" id="openNow" hidden></span></span></li>
      </ul>
      <div class="btn-row">
        <a class="btn btn-dark" href="${U.mapa}" target="_blank" rel="noopener">${icon('pin')}<span>Como chegar</span></a>
        <a class="btn btn-line" href="${wa(`Olá! Tenho uma dúvida sobre a loja do ${U.nome}.`)}" target="_blank" rel="noopener" data-wa="loja">${icon('wa')}<span>WhatsApp</span></a>
      </div>
      <ol class="facts">
        ${LOJA.diferenciais.map((d, i) => `<li><span class="mono">${pad2(i + 1)}</span><div><b>${esc(d.titulo)}</b><p>${esc(d.texto)}</p></div></li>`).join('')}
      </ol>
      ${futuro('Avaliações verificadas', LOJA.futuro.avaliacoes, (a) => `<ul class="reviews">${a.map((r) => `<li><blockquote>${esc(r.texto)}</blockquote><p class="mono">${esc(r.autor)} · ${esc(r.fonte)}</p></li>`).join('')}</ul>`)}
    </div>
  </div>
</section>`;

  const catHero = (c, crumbs) => `<section class="cat-hero" aria-labelledby="catTitle">
  <div class="cat-banner">
    ${c.banner ? bannerPicture(c, { eager: true }) : ''}
    <div class="cat-copy">
      ${crumbsHTML(crumbs)}
      <h1 class="cat-title" id="catTitle">${esc(c.titulo)}</h1>
    </div>
  </div>
</section>`;

  /* ---------------- página inicial ---------------- */
  function home() {
    const slides = LOJA.abertura.map((id) => cats[id]).filter((c) => c && c.banner);
    const first = slides[0];
    const hero = `<section class="hero" id="hero" aria-roledescription="carrossel" aria-label="Categorias da loja">
  <div class="hero-stage" id="heroStage">
    <h1 class="hero-h1 mono">Júnior Tech · Acessórios para celular e assistência técnica · ${esc(U.nome)}</h1>
    ${slides.map((c, i) => `<article class="slide${i === 0 ? ' is-active' : ''}" aria-roledescription="slide" aria-label="${i + 1} de ${slides.length}: ${esc(c.titulo)}"${i ? ' aria-hidden="true"' : ''}>
      <div class="slide-media">${bannerPicture(c, { eager: i === 0, lazySrc: i > 0 })}</div>
      <div class="slide-copy">
        <p class="mono slide-idx"><span>${pad2(i + 1)}</span> / ${pad2(slides.length)}</p>
        <h2 class="slide-title">${esc(c.titulo)}</h2>
        <a class="btn btn-light" href="/${c.id}/"${i ? ' tabindex="-1"' : ''}><span>Ver categoria</span>${icon('arrow')}</a>
      </div>
    </article>`).join('\n    ')}
    ${slides.length > 1 ? `<div class="hero-ctrl">
      <div class="hero-dots" role="group" aria-label="Escolher categoria">${slides.map((c, i) => `<button type="button" class="hero-dot" data-go="${i}" aria-label="${esc(c.titulo)}"${i === 0 ? ' aria-current="true"' : ''}><i></i></button>`).join('')}</div>
      <div class="hero-arrows">
        <button type="button" class="icon-btn icon-btn-glass" data-step="-1" aria-label="Categoria anterior">${icon('left')}</button>
        <button type="button" class="icon-btn icon-btn-glass" data-step="1" aria-label="Próxima categoria">${icon('right')}</button>
      </div>
    </div>` : ''}
  </div>
</section>`;
    const main = `<main id="conteudo">
${hero}
<section class="cats" id="categorias" aria-labelledby="catsTitle">
  <div class="wrap">
    <div class="sec-head"><h2 class="sec-title" id="catsTitle">Categorias</h2><p class="mono sec-count">${pad2(categorias.length)}</p></div>
    <div class="ct-grid">${categoryTiles(null, { assist: true })}</div>
  </div>
</section>
${catalogo({ cat: null, titulo: 'Produtos' })}
${servicos}
${loja}
</main>`;
    return head({
      title: `${LOJA.nome} · Acessórios para celular e assistência técnica em Aldeia`,
      description: `Capinhas, carregadores, fones, caixas de som, smartwatches e perfumes. Assistência técnica de celular, notebook e computador. Loja no ${U.nome}. Pedido pelo WhatsApp.`,
      path: '/',
      preload: first ? bannerPreload(first) : '',
      jsonld: { '@context': 'https://schema.org', '@graph': [storeLd, { '@type': 'WebSite', name: LOJA.nome, url: LOJA.site + '/', inLanguage: 'pt-BR' }] }
    }) + page('data-page="inicio"', 'inicio', main);
  }

  /* ---------------- página de categoria ---------------- */
  function categoria(c) {
    const main = `<main id="conteudo">
${catHero(c, [['Início', '/'], [c.nome, `/${c.id}/`]])}
${catalogo({ cat: c, titulo: c.nome })}
<section class="cats cats-more" aria-labelledby="moreTitle">
  <div class="wrap">
    <div class="sec-head"><h2 class="sec-title sec-title-sm" id="moreTitle">Outras categorias</h2></div>
    <div class="ct-grid ct-rail">${categoryTiles(c.id, { assist: true })}</div>
  </div>
</section>
</main>`;
    return head({
      title: `${c.nome} em Aldeia · ${LOJA.nome}`,
      description: `${c.descricao} Na ${LOJA.nome}, ${U.nome}. Consulte disponibilidade e faça o pedido pelo WhatsApp.`,
      path: `/${c.id}/`,
      preload: bannerPreload(c),
      jsonld: { '@context': 'https://schema.org', '@graph': [storeLd, crumbsLd([['Início', '/'], [c.nome, `/${c.id}/`]])] }
    }) + page(`data-page="categoria" data-cat="${c.id}"`, c.id, main);
  }

  /* ---------------- página do produto ---------------- */
  const confirmadas = LOJA.pagamento.modalidades.filter((m) => m.confirmado).map((m) => m.nome);
  const pagamentoCurto = confirmadas.length ? confirmadas.join(', ') : 'Forma e condições combinadas com o atendimento';
  const PD_SIZES = '(min-width: 1180px) 560px, (min-width: 768px) 48vw, 100vw';

  function galeria(p) {
    const fotos = p.fotos;
    if (!fotos.length) {
      return `<div class="pd-gallery"><div class="pd-stage"><div class="pd-track"><figure class="pd-slide pd-slide-empty"><span class="pc-nophoto"><span class="mono">${esc(cats[p.cat].nome)}</span><b>${esc(p.marca || p.nome)}</b><span class="mono">Foto em breve</span></span></figure></div></div></div>`;
    }
    const n = fotos.length;
    return `<div class="pd-gallery${n > 1 ? ' multi' : ''}" data-gallery data-fotos="${esc(fotos.join('|'))}">
  ${n > 1 ? `<div class="pd-thumbs" role="group" aria-label="Escolher foto">${fotos.map((f, i) => `<button type="button" class="pd-thumb" data-thumb="${i}" aria-label="Foto ${i + 1} de ${n}"${i ? '' : ' aria-current="true"'}><img src="${fotoSrc(f, 400)}" alt="" width="400" height="400" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}
  <div class="pd-stage">
    <div class="pd-track" id="pdTrack">
      ${fotos.map((f, i) => `<figure class="pd-slide" data-i="${i}"><button type="button" class="pd-zoombtn" data-zoom="${i}" aria-label="Ampliar foto ${i + 1} de ${n}">${productPicture(f, i ? `${p.nome}, foto ${i + 1}` : p.nome, { sizes: PD_SIZES, eager: i === 0, high: i === 0 })}</button></figure>`).join('')}
    </div>
    ${n > 1 ? `<div class="pd-dots" aria-hidden="true">${fotos.map((f, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}
    <span class="pd-zoomhint" aria-hidden="true">${icon('zoom', 'ico ico-sm')}<span>Ampliar</span></span>
  </div>
</div>`;
  }

  function produto(p) {
    const c = cats[p.cat];
    const crumbs = [['Início', '/'], [c.nome, `/${c.id}/`], [p.nome, productHref(p)]];
    const ids = [p.marca && `Marca ${p.marca}`, p.modelo && `Modelo ${p.modelo}`, p.codigo && `Cód. ${p.codigo}`].filter(Boolean);
    const firstOpt = p.variacoes ? p.variacoes.opcoes.find((o) => o.disponivel !== false) : null;
    const stock = p.disponivel === true ? '<p class="pc-stock">Disponível</p>'
      : p.disponivel === false ? '<p class="pc-stock off">Indisponível no momento</p>'
        : '<p class="pd-stock-ask">Disponibilidade confirmada pelo atendimento</p>';
    const variacoes = p.variacoes ? `<fieldset class="pd-opts" id="pdOpts">
        <legend>${esc(p.variacoes.rotulo)}: <b id="pdOptName">${firstOpt ? esc(firstOpt.nome) : ''}</b></legend>
        <div>${p.variacoes.opcoes.map((o) => `<label class="opt"><input type="radio" name="pdOpt" value="${esc(o.nome)}"${o.disponivel === false ? ' disabled' : ''}${o === firstOpt ? ' checked' : ''}><span>${esc(o.nome)}${o.disponivel === false ? '<span class="sr-only"> (indisponível)</span>' : ''}</span></label>`).join('')}</div>
      </fieldset>` : '';
    const compra = p.disponivel === false
      ? `<a class="btn btn-line btn-block" href="${wa(msgProduto(p))}" target="_blank" rel="noopener" data-wa="produto">${icon('wa')}<span>Consultar disponibilidade</span></a>`
      : `<div class="pd-buyrow">
          <div class="qty qty-lg" role="group" aria-label="Quantidade"><button type="button" data-pdq="-1" aria-label="Diminuir quantidade">${icon('minus')}</button><output id="pdQty" aria-live="polite">1</output><button type="button" data-pdq="1" aria-label="Aumentar quantidade">${icon('plus')}</button></div>
          <button type="submit" class="btn btn-accent pd-add" id="pdAdd">${icon('bag')}<span>Adicionar à sacola</span></button>
        </div>
        <button type="button" class="btn btn-line btn-block" id="pdWa">${icon('wa')}<span>Comprar pelo WhatsApp</span></button>`;
    const notas = [
      ['shield', p.garantia ? esc(p.garantia) : 'Garantia legal do Código de Defesa do Consumidor.', '/garantia/', 'Garantia'],
      ['card', esc(pagamentoCurto) + '.', '/formas-de-pagamento/', 'Pagamento'],
      ['box', esc(LOJA.entrega.texto), null],
      ['swap', 'Trocas e devoluções conforme a lei.', '/trocas-e-devolucoes/', 'Ver política']
    ];
    const secoes = [];
    if (p.descricao) secoes.push(['Descrição', `<p>${esc(p.descricao)}</p>`]);
    if (p.caracteristicas.length) secoes.push(['Características', `<ul class="ticks">${p.caracteristicas.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`]);
    if (p.especificacoes.length) secoes.push(['Especificações técnicas', `<dl class="specs">${p.especificacoes.map((e) => `<div><dt>${esc(e.nome)}</dt><dd>${esc(e.valor)}</dd></div>`).join('')}</dl>`]);
    if (p.compat.length) secoes.push(['Compatibilidade', `<ul class="tags">${p.compat.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`]);
    if (p.embalagem.length) secoes.push(['Conteúdo da embalagem', `<ul class="ticks">${p.embalagem.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`]);
    secoes.push(['Garantia', `<p>${p.garantia ? esc(p.garantia) + ' ' : ''}Todo produto tem a garantia legal do Código de Defesa do Consumidor: 90 dias para produtos duráveis e 30 dias para não duráveis. <a href="/garantia/">Como solicitar</a></p>`]);
    secoes.push(['Formas de pagamento', `<p>${confirmadas.length ? esc(confirmadas.join(', ')) + '. ' : esc(LOJA.pagamento.avisoPendente) + ' '}O site não processa pagamentos. <a href="/formas-de-pagamento/">Saiba mais</a></p>`]);
    secoes.push(['Trocas e devoluções', '<p>Em compras a distância, você pode desistir em até 7 dias após o recebimento. Produtos com defeito seguem a garantia legal. <a href="/trocas-e-devolucoes/">Ver política completa</a></p>']);
    const relacionados = [...produtos.filter((x) => x.cat === p.cat && x.id !== p.id), ...produtos.filter((x) => x.cat !== p.cat)].slice(0, 4);

    const main = `<main id="conteudo" class="pd-page">
<div class="wrap">
  ${crumbsHTML(crumbs, 'crumbs-dark pd-crumbs')}
  <div class="pd" data-produto="${esc(p.id)}">
    ${galeria(p)}
    <div class="pd-info">
      <p class="mono pd-cat"><a href="/${c.id}/">${esc(c.nome)}</a>${p.demo ? '<span class="pd-demo">Demonstrativo</span>' : ''}</p>
      <h1 class="pd-title">${esc(p.nome)}</h1>
      ${ids.length ? `<p class="pd-ids">${ids.map(esc).join('<span aria-hidden="true">·</span>')}</p>` : ''}
      <p class="pd-price" id="pdPrice">${priceHTML(p)}</p>
      ${stock}
      <form class="pd-buy" id="pdBuy" novalidate>
        ${variacoes}
        ${compra}
        <p class="qv-msg" id="pdMsg" role="status"></p>
      </form>
      ${p.compat.length ? `<p class="pd-compat"><span>Compatível com</span> ${esc(p.compat.slice(0, 4).join(', '))}${p.compat.length > 4 ? '…' : ''}</p>` : ''}
      <ul class="pd-notes">${notas.map(([ic, t, href, lbl]) => `<li>${icon(ic, 'ico ico-sm')}<span>${t}${href ? ` <a href="${href}">${esc(lbl)}</a>` : ''}</span></li>`).join('')}</ul>
      ${p.demo ? '<p class="pd-demo-note">Produto demonstrativo: nome, preço e características ilustrativos, para apresentação do site.</p>' : ''}
    </div>
  </div>
  <div class="pd-details">
    ${secoes.map(([t, h], i) => `<section class="pd-sec" aria-labelledby="pds${i}"><h2 id="pds${i}">${t}</h2><div class="pd-sec-body">${h}</div></section>`).join('')}
  </div>
</div>
${relacionados.length ? `<section class="catalog related" aria-labelledby="relTitle">
  <div class="wrap">
    <div class="sec-head"><h2 class="sec-title sec-title-sm" id="relTitle">Produtos relacionados</h2></div>
    <div class="grid">${relacionados.map((x, i) => productCard(x, cats, i)).join('')}</div>
  </div>
</section>` : ''}
</main>
<div class="zoom" id="zoom" role="dialog" aria-modal="true" aria-label="Foto ampliada" hidden>
  <div class="zoom-stage" id="zoomStage"><img id="zoomImg" alt="" width="1200" height="1200" decoding="async"></div>
  <button type="button" class="icon-btn zoom-close" data-zoom-close aria-label="Fechar">${icon('close')}</button>
  ${p.fotos.length > 1 ? `<button type="button" class="icon-btn zoom-nav zoom-prev" data-zoom-step="-1" aria-label="Foto anterior">${icon('left')}</button><button type="button" class="icon-btn zoom-nav zoom-next" data-zoom-step="1" aria-label="Próxima foto">${icon('right')}</button>` : ''}
  <p class="zoom-count mono" id="zoomCount" aria-live="polite"></p>
</div>`;
    const ld = productLd(p);
    return head({
      title: `${p.nome} · ${LOJA.nome}`,
      description: (p.descricao || `${p.nome} na ${LOJA.nome}, ${U.nome}.`).slice(0, 155),
      path: productHref(p),
      type: 'product',
      image: p.fotos[0] ? LOJA.site + fotoSrc(p.fotos[0], 800) : null,
      preload: p.fotos[0] ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${fotoSrc(p.fotos[0], 400, 'avif')} 400w, ${fotoSrc(p.fotos[0], 800, 'avif')} 800w" imagesizes="${PD_SIZES}" fetchpriority="high">\n` : '',
      jsonld: { '@context': 'https://schema.org', '@graph': [storeLd, crumbsLd(crumbs), ...(ld ? [ld] : [])] }
    }) + page(`data-page="produto" data-cat="${c.id}" data-produto="${esc(p.id)}"`, c.id, main);
  }

  /* ---------------- assistência técnica ---------------- */
  function assistencia() {
    const main = `<main id="conteudo">
${catHero(ASSIST, [['Início', '/'], ['Assistência técnica', '/assistencia-tecnica/']])}
${servicos}
${loja}
</main>`;
    return head({
      title: `Assistência técnica em Aldeia · ${LOJA.nome}`,
      description: `Reparo de celular, notebook e computador: troca de tela, bateria, conector, formatação e upgrade. Orçamento pelo WhatsApp. ${U.nome}.`,
      path: '/assistencia-tecnica/',
      preload: bannerPreload(ASSIST),
      jsonld: { '@context': 'https://schema.org', '@graph': [storeLd, crumbsLd([['Início', '/'], ['Assistência técnica', '/assistencia-tecnica/']])] }
    }) + page('data-page="assistencia"', 'assistencia', main);
  }

  /* ---------------- páginas institucionais ---------------- */
  const legalLinks = [...POL.map((x) => [x.slug, x.titulo]), ['empresa', 'Dados da empresa']];
  const draft = LOJA.politicas.aprovadas ? '' : '<aside class="legal-draft" role="note"><b>Minuta em validação.</b> Esta versão ainda não foi aprovada pela Júnior Tech e pode ser alterada. Em caso de dúvida, fale com o atendimento.</aside>';
  function legalShell({ slug, titulo, descricao, resumo, corpo, toc }) {
    const path = `/${slug}/`;
    const main = `<main id="conteudo" class="legal">
<div class="wrap">
  ${crumbsHTML([['Início', '/'], [titulo, path]], 'crumbs-dark')}
  <header class="legal-head">
    <p class="mono eyebrow">Informações da loja</p>
    <h1 class="legal-title">${esc(titulo)}</h1>
    ${resumo ? `<p class="legal-lead">${esc(resumo)}</p>` : ''}
    <p class="mono legal-meta">${LOJA.politicas.aprovadas ? 'Última revisão' : 'Minuta · revisão'} ${dataRev}</p>
  </header>
  ${draft}
  <div class="legal-body">
    ${toc && toc.length > 3 ? `<nav class="legal-toc" aria-label="Nesta página"><p class="mono">Nesta página</p><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>` : '<div class="legal-toc-empty"></div>'}
    <article class="legal-text">${corpo}</article>
  </div>
  <nav class="legal-more" aria-label="Outras informações">${legalLinks.filter(([s]) => s !== slug).map(([s, t]) => `<a href="/${s}/">${esc(t)}${icon('arrow', 'ico ico-sm')}</a>`).join('')}</nav>
</div>
</main>`;
    return head({
      title: `${titulo} · ${LOJA.nome}`, description: descricao, path, noindex: !LOJA.politicas.aprovadas,
      jsonld: { '@context': 'https://schema.org', '@graph': [storeLd, crumbsLd([['Início', '/'], [titulo, path]])] }
    }) + page(`data-page="legal" data-legal="${slug}"`, slug, main);
  }
  const slugify = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const legais = () => POL.map((x) => {
    const toc = x.secoes.map(([t]) => [slugify(t), t]);
    const corpo = x.secoes.map(([t, h], i) => `<section id="${toc[i][0]}"><h2>${esc(t)}</h2>${h}</section>`).join('');
    return [x.slug, legalShell({ ...x, corpo, toc })];
  });

  function empresa() {
    const E = LOJA.empresa;
    const end = [[U.logradouro, U.numero].filter(Boolean).join(', '), U.referencia, U.bairro, [U.cidade, U.estado].filter(Boolean).join(' – ')].filter(Boolean).join(' · ');
    const rows = [
      ['Nome fantasia', esc(E.nomeFantasia)],
      ['Razão social', E.razaoSocial && esc(E.razaoSocial)],
      ['CNPJ', E.cnpj && esc(E.cnpj)],
      ['Unidade', esc(U.nome)],
      ['Endereço', esc(end)],
      ['CEP', U.cep && esc(U.cep)],
      ['WhatsApp', `<a href="${wa()}" target="_blank" rel="noopener" data-wa="empresa">${esc(LOJA.whatsapp.exibicao)}</a>`],
      ['E-mail', E.email && `<a href="mailto:${esc(E.email)}">${esc(E.email)}</a>`],
      ['Instagram', `<a href="${LOJA.instagram.url}" target="_blank" rel="noopener">@${esc(LOJA.instagram.usuario)}</a>`],
      ['Horário de funcionamento', esc(U.horarioTexto)],
      ['Localização', `<a href="${U.mapa}" target="_blank" rel="noopener">Abrir no Google Maps</a>`]
    ].filter(([, v]) => v);
    const corpo = `<section><h2>Identificação e contato</h2><dl class="specs specs-wide">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<p class="legal-note">A Júnior Tech atende exclusivamente na unidade do ${esc(U.nome)}.</p></section>`;
    return legalShell({ slug: 'empresa', titulo: 'Dados da empresa', descricao: `Dados de contato e localização da ${LOJA.nome}, ${U.nome}.`, resumo: 'Informações de identificação, contato e localização da loja.', corpo });
  }

  function naoEncontrada() {
    return head({ title: `Página não encontrada · ${LOJA.nome}`, description: 'Esta página não existe.', path: '/404', noindex: true, jsonld: { '@context': 'https://schema.org', ...storeLd } }) +
      page('data-page="404"', '', `<main id="conteudo" class="nf">
  <div class="wrap">
    <p class="mono eyebrow">Erro 404</p>
    <h1 class="sec-title">Página não encontrada.</h1>
    <p>O endereço pode ter mudado. Veja as categorias da loja:</p>
    <div class="ct-grid ct-rail">${categoryTiles(null, { assist: true })}</div>
  </div>
</main>`);
  }

  return { home, categoria, produto, assistencia, legais, empresa, naoEncontrada, consentimento };
}
