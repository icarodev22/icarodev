/* Templates compartilhados entre o build (HTML estático) e o navegador
   (filtros, busca, sacola). Funções puras que retornam strings. */

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const money = (v) => BRL.format(v);                         // tela: R$ e valor sempre juntos
export const moneyTxt = (v) => BRL.format(v).replace(/\s/g, " ");   // mensagens: espaço comum
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const waUrl = (numero, msg) => `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;
export const pad2 = (n) => String(n).padStart(2, '0');

/* ---------- Ícones (traço 1.6, 24px) ---------- */
const P = {
  bag: '<path d="M5.5 8.5h13l-1 11.5h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="M15 18l-6-6 6-6"/>',
  right: '<path d="M9 18l6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.8 13h9.4l.8-13M9.5 7V4.5h5V7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  ig: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/>',
  filter: '<path d="M4 6.5h16M7 12h10M10 17.5h4"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M11 8.5v5M8.5 11h5"/>',
  shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  card: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h3"/>',
  box: '<path d="M4 8 12 4l8 4v8l-8 4-8-4z"/><path d="m4 8 8 4 8-4M12 12v8"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5l3 3 5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.6-.4-.4-2.6z"/>'
};
const WA = '<path fill="currentColor" stroke="none" d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.4 4.8 5-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.1 8.1 0 1 1 12 20.1zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z"/>';
export const icon = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${n === 'wa' ? WA : P[n] || ''}</svg>`;

/* ---------- Imagens ---------- */
const srcset = (base, widths, fmt) => widths.map((w) => `${base}-${w}.${fmt} ${w}w`).join(', ');

/* Banner de categoria: arte inteira no desktop, recorte próprio no celular. */
export function bannerPicture(c, { eager = false, lazySrc = false, sizesDesk = '100vw', cls = '' } = {}) {
  const S = lazySrc ? 'data-srcset' : 'srcset';
  const m = `/assets/img/b/cat-${c.id}-m`;
  const d = `/assets/img/b/${c.banner}`;
  const pos = c.foco?.desktop ?? 50;
  return `<picture class="${cls}">` +
    `<source media="(max-width: 767px)" type="image/avif" ${S}="${srcset(m, [480, 800], 'avif')}" sizes="100vw">` +
    `<source media="(max-width: 767px)" type="image/webp" ${S}="${srcset(m, [480, 800], 'webp')}" sizes="100vw">` +
    `<source type="image/avif" ${S}="${srcset(d, [800, 1280, 2000], 'avif')}" sizes="${sizesDesk}">` +
    `<source type="image/webp" ${S}="${srcset(d, [800, 1280, 2000], 'webp')}" sizes="${sizesDesk}">` +
    `<img ${lazySrc ? 'data-src' : 'src'}="${d}-1280.webp" alt="${esc(c.alt)}" width="2000" height="667" style="--fx:${pos}%"` +
    (eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"') + '>' +
    '</picture>';
}

/* Miniatura de categoria: 4:5 no celular, 16:10 a partir do tablet. */
export function thumbPicture(c) {
  const t = `/assets/img/b/cat-${c.id}-t`;
  const m = `/assets/img/b/cat-${c.id}-m`;
  return '<picture>' +
    `<source media="(max-width: 767px)" type="image/avif" srcset="${srcset(t, [360, 560], 'avif')}" sizes="62vw">` +
    `<source media="(max-width: 767px)" type="image/webp" srcset="${srcset(t, [360, 560], 'webp')}" sizes="62vw">` +
    `<source type="image/avif" srcset="${srcset(m, [480, 800], 'avif')}" sizes="(min-width: 1280px) 300px, 25vw">` +
    `<source type="image/webp" srcset="${srcset(m, [480, 800], 'webp')}" sizes="(min-width: 1280px) 300px, 25vw">` +
    `<img src="${m}-480.webp" alt="" width="480" height="300" loading="lazy" decoding="async">` +
    '</picture>';
}

/* Foto de produto: 400 (catálogo) e 800 (página do produto). 1200 só na ampliação. */
export const fotoSrc = (foto, w, fmt = 'webp') => `/assets/products/${foto}-${w}.${fmt}`;
export function productPicture(foto, alt, { sizes = '(min-width: 1280px) 290px, (min-width: 768px) 30vw, 48vw', eager = false, high = false, attrs = '' } = {}) {
  return '<picture>' +
    `<source type="image/avif" srcset="${fotoSrc(foto, 400, 'avif')} 400w, ${fotoSrc(foto, 800, 'avif')} 800w" sizes="${sizes}">` +
    `<source type="image/webp" srcset="${fotoSrc(foto, 400)} 400w, ${fotoSrc(foto, 800)} 800w" sizes="${sizes}">` +
    `<img src="${fotoSrc(foto, 400)}" alt="${esc(alt)}" width="800" height="800"${eager ? '' : ' loading="lazy"'}${high ? ' fetchpriority="high"' : ''} decoding="async"${attrs}>` +
    '</picture>';
}
export const productHref = (p) => `/produto/${p.id}/`;

/* ---------- Mensagens de WhatsApp ---------- */
export const msgCategoria = (c) => c
  ? `Olá! Gostaria de consultar os produtos disponíveis na categoria de ${c.wa} da Júnior Tech.`
  : 'Olá! Gostaria de consultar os produtos disponíveis na Júnior Tech.';
export const msgProduto = (p) =>
  `Olá! Vi no site da Júnior Tech o produto "${p.nome}"${p.modelo ? ` (modelo ${p.modelo})` : ''}. Gostaria de consultar a disponibilidade.`;

/* ---------- Preço ---------- */
export function priceHTML(p) {
  if (p.variacoes && p.precoMin) {
    return `<span class="price-now">${p.precoVaria ? '<small>a partir de</small> ' : ''}${money(p.precoMin)}</span>`;
  }
  if (p.preco && p.precoAnterior) {
    return `<span class="price-now">${money(p.preco)}</span><s class="price-old"><span class="sr-only">Antes: </span>${money(p.precoAnterior)}</s>`;
  }
  if (p.preco) return `<span class="price-now">${money(p.preco)}</span>`;
  return '<span class="price-ask">Consulte o preço</span>';
}

/* ---------- Card de produto ---------- */
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export function variacaoResumo(p) {
  if (!p.variacoes) return '';
  const r = p.variacoes.rotulo.toLowerCase();
  const n = p.variacoes.opcoes.length;
  if (/^cor/.test(r)) return plural(n, 'cor', 'cores');
  if (/modelo/.test(r)) return plural(n, 'modelo', 'modelos');
  return `${plural(n, 'opção', 'opções')} de ${r}`;
}
export function productCard(p, cats, i = 0) {
  const href = productHref(p);
  const media = p.fotos.length
    ? productPicture(p.fotos[0], p.nome)
    : `<span class="pc-nophoto" aria-hidden="true"><span class="mono">${esc(cats[p.cat].nome)}</span><b>${esc(p.marca || p.nome)}</b><span class="mono">Foto em breve</span></span>`;
  const meta = [p.marca, variacaoResumo(p)].filter(Boolean);
  const stock = p.disponivel === true ? '<p class="pc-stock">Disponível</p>' : p.disponivel === false ? '<p class="pc-stock off">Indisponível</p>' : '';
  const add = p.disponivel === false
    ? `<button type="button" class="pc-add" disabled aria-label="${esc(p.nome)} indisponível">${icon('bag')}</button>`
    : p.variacoes
      ? `<button type="button" class="pc-add" data-quick="${esc(p.id)}" aria-label="Escolher ${esc(p.variacoes.rotulo.toLowerCase())} de ${esc(p.nome)}">${icon('plus')}</button>`
      : `<button type="button" class="pc-add" data-add="${esc(p.id)}" aria-label="Adicionar ${esc(p.nome)} à sacola">${icon('plus')}</button>`;
  return `<article class="pc" data-id="${esc(p.id)}" style="--i:${i % 12}">` +
    `<a class="pc-media" href="${href}" tabindex="-1" aria-hidden="true" data-vt="${esc(p.id)}">${media}${p.off ? `<span class="pc-badge">−${p.off}%</span>` : ''}</a>` +
    '<div class="pc-body">' +
    `<h3 class="pc-name"><a href="${href}" data-vt="${esc(p.id)}">${esc(p.nome)}</a></h3>` +
    (meta.length ? `<p class="pc-meta">${esc(meta.join(' · '))}</p>` : '') +
    `<div class="pc-foot"><p class="pc-price">${priceHTML(p)}</p>${add}</div>` +
    stock +
    '</div></article>';
}

/* ---------- Estado temporário da categoria ---------- */
export function emBreveHTML(c, numero) {
  return '<div class="soon">' +
    `<p class="mono soon-tag">${c ? esc(c.nome) : 'Catálogo'}</p>` +
    '<h2 class="soon-title">Em breve, novos produtos.</h2>' +
    '<p class="soon-text">Estamos preparando nosso catálogo para você.</p>' +
    `<a class="btn btn-line" href="${waUrl(numero, msgCategoria(c))}" target="_blank" rel="noopener" data-wa="consulta">${icon('wa')}<span>Consultar disponibilidade</span></a>` +
    '</div>';
}
