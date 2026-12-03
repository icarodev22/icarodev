/* Monta o HTML de cada página no build. */
import { esc, icon, waUrl, bannerPicture, thumbPicture, productCard, emBreveHTML, pad2 } from './templates.js';

const ANO = new Date().getFullYear();

export function criarPaginas({ LOJA, ASSISTENCIA, HERO, dados, assets, teste }) {
  const { categorias, produtos } = dados;
  const cats = Object.fromEntries(categorias.map((c) => [c.id, c]));
  const U = LOJA.unidade;
  const WA = LOJA.whatsapp.numero;
  const wa = (msg = LOJA.whatsapp.mensagemPadrao) => waUrl(WA, msg);
  const enderecoLinha = [U.nome, U.referencia].filter(Boolean).join(' · ');

  /* ---------------- <head> ---------------- */
  function head({ title, description, path, jsonld, preloadImg }) {
    const url = LOJA.site + path;
    return `<!DOCTYPE html>
<html lang="pt-BR" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${teste ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="' + (path === '/404' ? 'noindex' : 'index, follow, max-image-preview:large') + '">'}
<meta name="theme-color" content="#151517">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(LOJA.nome)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${LOJA.site}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin>
${preloadImg || ''}<link rel="stylesheet" href="${assets.css}">
<script>(function(d){var c=d.documentElement,n=navigator,m=window.matchMedia;c.className='js';
if((n.connection&&n.connection.saveData)||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(m&&m('(prefers-reduced-motion: reduce)').matches))c.className+=' lite';
var h=location.hash;if(/^#\\/[a-z-]+/.test(h)){var k=h.slice(2).split('/')[0];if(k)location.replace('/'+k+'/');}})(document);</script>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*/"},"eagerness":"moderate"}]}</script>
</head>`;
  }

  /* ---------------- dados estruturados ---------------- */
  const storeLd = {
    '@type': 'ElectronicsStore',
    '@id': `${LOJA.site}/#loja`,
    name: LOJA.nome,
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
  const productLd = (list) => list.filter((p) => p.preco || p.precoMin).map((p) => ({
    '@type': 'Product',
    name: p.nome,
    ...(p.marca ? { brand: { '@type': 'Brand', name: p.marca } } : {}),
    ...(p.modelo ? { model: p.modelo } : {}),
    ...(p.codigo ? { sku: p.codigo } : {}),
    ...(p.descricao ? { description: p.descricao } : {}),
    ...(p.fotos.length ? { image: `${LOJA.site}/assets/img/p/${p.fotos[0]}-720.webp` } : {}),
    offers: {
      '@type': 'Offer', priceCurrency: 'BRL', price: (p.preco || p.precoMin).toFixed(2),
      ...(p.disponivel !== null ? { availability: p.disponivel ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } : {}),
      seller: { '@id': `${LOJA.site}/#loja` }
    }
  }));

  /* ---------------- cabeçalho e navegação ---------------- */
  const logo = (cls = '') => `<img class="${cls}" src="/assets/img/m/logo-64.webp" srcset="/assets/img/m/logo-64.webp 1x, /assets/img/m/logo-128.webp 2x" width="87" height="64" alt="Júnior Tech">`;

  const catLinks = (atual) => categorias.map((c, i) =>
    `<a class="cp-item" href="/${c.id}/"${c.id === atual ? ' aria-current="page"' : ''}>` +
    (c.banner
      ? `<span class="cp-thumb"><img src="/assets/img/b/cat-${c.id}-t-360.webp" alt="" width="360" height="450" loading="lazy" decoding="async"></span>`
      : '<span class="cp-thumb cp-thumb-type" aria-hidden="true">+</span>') +
    `<span class="cp-name"><span class="mono">${pad2(i + 1)}</span>${esc(c.nome)}</span>${icon('arrow', 'ico cp-go')}</a>`).join('');

  function header(atual) {
    return `<a class="skip" href="#conteudo">Pular para o conteúdo</a>
${teste ? '<div class="test-flag" role="note">Ambiente de teste · produtos fictícios · não publicar</div>' : ''}
<header class="hdr" id="hdr">
  <div class="hdr-bar">
    <a class="hdr-logo" href="/" aria-label="Júnior Tech, página inicial">${logo()}</a>
    <nav class="hdr-nav" aria-label="Principal">
      <button class="hdr-link" type="button" id="catBtn" aria-expanded="false" aria-controls="catPanel">Categorias ${icon('down', 'ico ico-sm')}</button>
      <a class="hdr-link" href="/#assistencia">Assistência técnica</a>
      <a class="hdr-link hdr-link-store" href="/#loja">Loja</a>
    </nav>
    <form class="search" id="searchForm" action="/" role="search">
      <label class="sr-only" for="q">Buscar produtos e categorias</label>
      ${icon('search')}
      <input id="q" name="q" type="search" placeholder="Buscar produtos e categorias" autocomplete="off" enterkeyhint="search"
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
  <a class="cp-extra" href="/#assistencia">${icon('tool')}<span>Assistência técnica</span>${icon('arrow', 'ico cp-go')}</a>
</div>

<div class="panel searchsheet" id="searchSheet" role="dialog" aria-modal="true" aria-label="Buscar" hidden>
  <form class="search search-sheet-form" id="searchForm2" action="/" role="search">
    <label class="sr-only" for="q2">Buscar produtos e categorias</label>
    ${icon('search')}
    <input id="q2" name="q" type="search" placeholder="Buscar produtos e categorias" autocomplete="off" enterkeyhint="search"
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

  /* ---------------- sacola, ficha do produto, avisos ---------------- */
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
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  /* ---------------- rodapé ---------------- */
  const footer = `<footer class="ftr">
  <div class="ftr-card">
    <div class="ftr-brand">
      <a href="/" aria-label="Júnior Tech, página inicial">${logo('ftr-logo')}</a>
      <p>Acessórios para celular e assistência técnica no ${esc(U.nome)}.</p>
      <div class="ftr-social">
        <a class="icon-btn icon-btn-dark" href="${wa()}" target="_blank" rel="noopener" aria-label="WhatsApp" data-wa="rodape">${icon('wa')}</a>
        <a class="icon-btn icon-btn-dark" href="${LOJA.instagram.url}" target="_blank" rel="noopener" aria-label="Instagram @${esc(LOJA.instagram.usuario)}">${icon('ig')}</a>
      </div>
    </div>
    <nav class="ftr-col" aria-label="Categorias">
      <h2 class="mono">Categorias</h2>
      <ul>${categorias.map((c) => `<li><a href="/${c.id}/">${esc(c.nome)}</a></li>`).join('')}</ul>
    </nav>
    <div class="ftr-col">
      <h2 class="mono">Atendimento</h2>
      <ul>
        <li><a href="${wa()}" target="_blank" rel="noopener" data-wa="rodape">WhatsApp ${esc(LOJA.whatsapp.exibicao)}</a></li>
        <li><a href="${LOJA.instagram.url}" target="_blank" rel="noopener">Instagram @${esc(LOJA.instagram.usuario)}</a></li>
        <li><a href="/#assistencia">Assistência técnica</a></li>
      </ul>
    </div>
    <div class="ftr-col">
      <h2 class="mono">Loja</h2>
      <address>
        <b>${esc(U.nome)}</b>
        ${U.referencia ? `<span>${esc(U.referencia)}</span>` : ''}
        <span>${esc(U.horarioTexto)}</span>
      </address>
      <a class="ftr-map" href="${U.mapa}" target="_blank" rel="noopener">Como chegar ${icon('arrow', 'ico ico-sm')}</a>
    </div>
    <div class="ftr-bottom">
      <p>© ${ANO} ${esc(LOJA.nome)}</p>
      <p>Desenvolvimento e direção criativa: <a href="https://results.ag" target="_blank" rel="noopener">Results.ag</a></p>
    </div>
  </div>
</footer>`;

  /* ---------------- blocos de conteúdo ---------------- */
  function categoryTiles(excluir) {
    const list = categorias.filter((c) => c.id !== excluir);
    return list.map((c, i) =>
      `<a class="ct${c.banner ? '' : ' ct-type'}" href="/${c.id}/">` +
      `<span class="ct-media">${c.banner ? thumbPicture(c) : `<span class="ct-word" aria-hidden="true">${esc(c.nome)}</span>`}</span>` +
      `<span class="ct-label"><span class="mono">${pad2(i + 1)}</span><b>${esc(c.nome)}</b>${icon('arrow', 'ico ct-go')}</span></a>`).join('');
  }

  function catalogo({ cat, titulo }) {
    const lista = produtos.filter((p) => !cat || p.cat === cat.id);
    const vazio = !lista.length;
    // pré-renderiza a primeira página para SEO e para não haver salto de layout
    const ordenada = lista.slice().sort((a, b) => (b.destaque - a.destaque) || (cats[a.cat].ordem - cats[b.cat].ordem) || (a.ordem - b.ordem));
    const grid = vazio ? emBreveHTML(cat, WA) : `<div class="grid">${ordenada.slice(0, dados.porPagina).map((p) => productCard(p, cats)).join('')}</div>`;
    return `<section class="catalog" id="produtos" aria-labelledby="catalogTitle" data-cat="${cat ? cat.id : ''}">
  <div class="wrap">
    <div class="sec-head${cat ? ' sec-head-tight' : ''}">
      <h2 class="sec-title${cat ? ' sr-only' : ''}" id="catalogTitle">${esc(titulo)}</h2>
      <p class="mono sec-count" id="resultCount" aria-live="polite">${vazio ? '' : `${lista.length} ${lista.length === 1 ? 'produto' : 'produtos'}`}</p>
    </div>
    <div class="toolbar" id="toolbar"${vazio ? ' hidden' : ''}></div>
    <div id="catalogBody">${grid}</div>
    <div class="more-wrap"><button class="btn btn-line" type="button" id="moreBtn"${lista.length > dados.porPagina ? '' : ' hidden'}>Mostrar mais produtos</button></div>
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
        ${ASSISTENCIA.aparelhos.map((a) => `<div class="svc-list"><h3 class="mono">${esc(a.nome)}</h3><ul>${a.servicos.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('')}
      </div>
    </div>
    <form class="svc-form" id="svcForm" novalidate>
      <p class="svc-form-title">Solicitar orçamento</p>
      <fieldset class="seg">
        <legend>Aparelho</legend>
        <div class="seg-track">${ASSISTENCIA.aparelhos.map((a, i) => `<label class="seg-opt"><input type="radio" name="aparelho" value="${esc(a.id)}"${i === 0 ? ' checked' : ''}><span>${esc(a.nome)}</span></label>`).join('')}</div>
      </fieldset>
      <label class="field"><span>Marca e modelo</span><input name="modelo" type="text" maxlength="80" placeholder="Ex.: marca e modelo do aparelho" autocomplete="off"></label>
      <label class="field"><span>Serviço</span>
        <select name="servico" id="svcServico">
          ${ASSISTENCIA.aparelhos[0].servicos.map((s) => `<option>${esc(s)}</option>`).join('')}
          <option value="">Outro / não sei</option>
        </select>
      </label>
      <label class="field"><span>Descreva o problema</span><textarea name="problema" rows="3" maxlength="500" placeholder="O que está acontecendo com o aparelho?"></textarea></label>
      <p class="field-error" id="svcError" role="alert" hidden></p>
      <button class="btn btn-accent btn-block" type="submit">${icon('wa')}<span>Solicitar orçamento pelo WhatsApp</span></button>
      <p class="fine">Você revisa a mensagem no WhatsApp antes de enviar.</p>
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
        <a class="btn btn-line" href="${wa('Olá! Tenho uma dúvida sobre a loja do Km 10, Aldeia.')}" target="_blank" rel="noopener" data-wa="loja">${icon('wa')}<span>WhatsApp</span></a>
      </div>
      <ol class="facts">
        ${LOJA.diferenciais.map((d, i) => `<li><span class="mono">${pad2(i + 1)}</span><div><b>${esc(d.titulo)}</b><p>${esc(d.texto)}</p></div></li>`).join('')}
      </ol>
      ${futuro('Avaliações verificadas', LOJA.avaliacoes, (a) => `<ul class="reviews">${a.map((r) => `<li><blockquote>${esc(r.texto)}</blockquote><p class="mono">${esc(r.autor)} · ${esc(r.fonte)}</p></li>`).join('')}</ul>`)}
      ${futuro('Políticas da loja', LOJA.politicas, (a) => `<dl class="policies">${a.map((r) => `<dt>${esc(r.titulo)}</dt><dd>${esc(r.texto)}</dd>`).join('')}</dl>`)}
    </div>
  </div>
</section>`;

  const appData = `<script id="horario" type="application/json">${JSON.stringify({ h: U.horarios, tz: U.fusoHorario })}</script>`;
  const scripts = `${appData}\n<script src="${assets.js}" defer></script>`;

  /* ---------------- página inicial ---------------- */
  function home() {
    const slides = HERO.map((id) => cats[id]).filter((c) => c && c.banner);
    const first = slides[0];
    const preload = first
      ? `<link rel="preload" as="image" type="image/avif" media="(min-width: 768px)" imagesrcset="/assets/img/b/${first.banner}-800.avif 800w, /assets/img/b/${first.banner}-1280.avif 1280w, /assets/img/b/${first.banner}-2000.avif 2000w" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" type="image/avif" media="(max-width: 767px)" imagesrcset="/assets/img/b/cat-${first.id}-m-480.avif 480w, /assets/img/b/cat-${first.id}-m-800.avif 800w" imagesizes="100vw" fetchpriority="high">\n` : '';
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
    const body = `${header('inicio')}
<main id="conteudo">
${hero}
<section class="cats" id="categorias" aria-labelledby="catsTitle">
  <div class="wrap">
    <div class="sec-head"><h2 class="sec-title" id="catsTitle">Categorias</h2><p class="mono sec-count">${pad2(categorias.length)}</p></div>
    <div class="ct-grid">${categoryTiles()}<a class="ct ct-service" href="#assistencia"><span class="ct-media"><span class="ct-word" aria-hidden="true">Assistência técnica</span></span><span class="ct-label"><span class="mono">${icon('tool', 'ico ico-sm')}</span><b>Assistência técnica</b>${icon('arrow', 'ico ct-go')}</span></a></div>
  </div>
</section>
${catalogo({ cat: null, titulo: 'Produtos' })}
${servicos}
${loja}
</main>
${footer}
${tabbar('inicio')}
${overlays}
${scripts}
</body>
</html>`;
    return head({
      title: `${LOJA.nome} · Acessórios para celular e assistência técnica em Aldeia`,
      description: `Capinhas, carregadores, fones, caixas de som, smartwatches e perfumes. Assistência técnica de celular, notebook e computador. Loja no ${U.nome}. Pedido pelo WhatsApp.`,
      path: '/',
      preloadImg: preload,
      jsonld: { '@context': 'https://schema.org', '@graph': [storeLd, { '@type': 'WebSite', name: LOJA.nome, url: LOJA.site + '/', inLanguage: 'pt-BR' }, ...productLd(produtos)] }
    }) + '\n<body data-page="inicio">\n' + body;
  }

  /* ---------------- página de categoria ---------------- */
  function categoria(c) {
    const preload = c.banner
      ? `<link rel="preload" as="image" type="image/avif" media="(min-width: 768px)" imagesrcset="/assets/img/b/${c.banner}-800.avif 800w, /assets/img/b/${c.banner}-1280.avif 1280w, /assets/img/b/${c.banner}-2000.avif 2000w" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" type="image/avif" media="(max-width: 767px)" imagesrcset="/assets/img/b/cat-${c.id}-m-480.avif 480w, /assets/img/b/cat-${c.id}-m-800.avif 800w" imagesizes="100vw" fetchpriority="high">\n` : '';
    const banner = `<section class="cat-hero${c.banner ? '' : ' cat-hero-type'}" aria-labelledby="catTitle">
  <div class="cat-banner">
    ${c.banner ? bannerPicture(c, { eager: true }) : ''}
    <div class="cat-copy">
      <nav class="crumbs mono" aria-label="Você está em"><a href="/">Início</a><span aria-hidden="true">/</span><span aria-current="page">${esc(c.nome)}</span></nav>
      <h1 class="cat-title" id="catTitle">${esc(c.titulo)}</h1>
    </div>
  </div>
</section>`;
    const body = `${header(c.id)}
<main id="conteudo">
${banner}
${catalogo({ cat: c, titulo: c.nome })}
<section class="cats cats-more" aria-labelledby="moreTitle">
  <div class="wrap">
    <div class="sec-head"><h2 class="sec-title sec-title-sm" id="moreTitle">Outras categorias</h2></div>
    <div class="ct-grid ct-rail">${categoryTiles(c.id)}</div>
  </div>
</section>
</main>
${footer}
${tabbar(c.id)}
${overlays}
${scripts}
</body>
</html>`;
    return head({
      title: `${c.nome} em Aldeia · ${LOJA.nome}`,
      description: `${c.descricao} Na ${LOJA.nome}, ${U.nome}. Consulte disponibilidade e faça o pedido pelo WhatsApp.`,
      path: `/${c.id}/`,
      preloadImg: preload,
      jsonld: {
        '@context': 'https://schema.org',
        '@graph': [
          storeLd,
          { '@type': 'BreadcrumbList', itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Início', item: LOJA.site + '/' },
            { '@type': 'ListItem', position: 2, name: c.nome, item: `${LOJA.site}/${c.id}/` }] },
          ...productLd(produtos.filter((p) => p.cat === c.id))
        ]
      }
    }) + `\n<body data-page="categoria" data-cat="${c.id}">\n` + body;
  }

  function naoEncontrada() {
    return head({ title: `Página não encontrada · ${LOJA.nome}`, description: 'Esta página não existe.', path: '/404', jsonld: { '@context': 'https://schema.org', ...storeLd } }) +
      `\n<body data-page="404">\n${header('')}
<main id="conteudo" class="nf">
  <div class="wrap">
    <p class="mono eyebrow">Erro 404</p>
    <h1 class="sec-title">Página não encontrada.</h1>
    <p>O endereço pode ter mudado. Veja as categorias da loja:</p>
    <div class="ct-grid ct-rail">${categoryTiles()}</div>
  </div>
</main>
${footer}
${tabbar('')}
${overlays}
${scripts}
</body>
</html>`;
  }

  return { home, categoria, naoEncontrada };
}
