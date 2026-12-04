/* =========================================================
   JÚNIOR TECH · interações do site
   Catálogo com filtros, busca, página do produto e galeria,
   sacola + WhatsApp, abertura, orçamento da assistência,
   loja, consentimento e transições. Sem dependências.
   ========================================================= */
import DADOS from 'virtual:dados';
import { normText } from './normalizar.js';
import { esc, icon, money, moneyTxt, waUrl, productCard, productPicture, productHref, priceHTML, emBreveHTML, msgCategoria, pad2, fotoSrc } from './templates.js';
import { grupos, painelHTML, ativosHTML, ordemHTML, opcoesOrdem, ordenar, aplicar, contagem, contaAtivos, priceOf, relevancia } from './catalogo.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const root = document.documentElement;
const LITE = root.classList.contains('lite');
const DEMO = DADOS.modo === 'demo'; // só a apresentação mostra a prévia; o build de teste valida o link real
const WA = DADOS.loja.wa.numero;
const CATS = Object.fromEntries(DADOS.categorias.map((c) => [c.id, c]));
const PRODUTOS = DADOS.produtos;
const byId = Object.fromEntries(PRODUTOS.map((p) => [p.id, p]));
const PAGE = document.body.dataset.page;
const PAGE_CAT = PAGE === 'categoria' ? document.body.dataset.cat : null;
const mqMobile = matchMedia('(max-width: 767px)');
const mqSheet = matchMedia('(max-width: 1023px)'); // filtros em folha inferior abaixo do desktop
const VT = 'startViewTransition' in document && !LITE;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* modo privado: segue sem salvar */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* idem */ } }
};

/* endereços antigos (?produto=) levam à página do produto */
{
  const legacy = new URLSearchParams(location.search).get('produto');
  if (legacy && byId[legacy]) location.replace(productHref(byId[legacy]));
}

/* ---------- aviso (toast) ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg, action) {
  toastEl.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button type="button">${esc(action.label)}</button>` : '');
  if (action) $('button', toastEl).addEventListener('click', () => { toastEl.classList.remove('show'); action.run(); });
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), action ? 3800 : 2400);
}

/* =========================================================
   PAINÉIS: categorias, busca, sacola, escolha rápida, filtros,
   prévia da mensagem e foto ampliada
   ========================================================= */
const scrim = $('#scrim');
const hdr = $('#hdr');
let open = null; // { el, trigger, modal }

function setTriggers(el, on) {
  $$(`[aria-controls="${el.id}"]`).forEach((b) => b.setAttribute('aria-expanded', on ? 'true' : 'false'));
}
function openPanel(el, trigger, { modal = true, focus } = {}) {
  if (open && open.el === el) return;
  if (open) closePanel(true);
  open = { el, trigger: trigger || document.activeElement, modal };
  el.hidden = false;
  if (modal) { scrim.hidden = false; document.body.classList.add('lock'); }
  hdr.classList.remove('is-hidden');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.classList.add('open');
    if (modal) scrim.classList.add('open');
  }));
  setTriggers(el, true);
  toastEl.classList.remove('show');
  setTimeout(() => (focus || $('[data-close]', el) || el).focus({ preventScroll: true }), 60);
}
function closePanel(silent) {
  if (!open) return;
  const { el, trigger } = open;
  open = null;
  el.classList.remove('open');
  scrim.classList.remove('open');
  setTriggers(el, false);
  document.body.classList.remove('lock');
  const done = () => { if (!el.classList.contains('open') && !('persist' in el.dataset)) el.hidden = true; if (!open) scrim.hidden = true; };
  setTimeout(done, LITE ? 0 : 400);
  if (!silent && trigger && trigger.focus) trigger.focus({ preventScroll: true });
}
scrim.addEventListener('click', () => closePanel());
document.addEventListener('keydown', (e) => {
  if (!open) return;
  if (e.key === 'Escape') { e.preventDefault(); closePanel(); return; }
  if (e.key === 'Tab' && open.modal) {
    const f = $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', open.el).filter((n) => n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-close]');
  if (c && open && open.el.contains(c)) closePanel();
});

/* categorias: menu suspenso no desktop, folha inferior no celular */
const catPanel = $('#catPanel');
function toggleCats(trigger) {
  if (open && open.el === catPanel) return closePanel();
  openPanel(catPanel, trigger, { modal: mqMobile.matches, focus: $('.cp-item', catPanel) });
}
$('#catBtn').addEventListener('click', (e) => toggleCats(e.currentTarget));
$$('[data-open-cats]').forEach((b) => b.addEventListener('click', () => toggleCats(b)));
document.addEventListener('click', (e) => {
  if (open && open.el === catPanel && !open.modal && !catPanel.contains(e.target) && !e.target.closest('#catBtn')) closePanel(true);
});
catPanel.addEventListener('click', (e) => { if (e.target.closest('a[href^="/#"]')) closePanel(true); });

/* =========================================================
   CABEÇALHO: compacto ao rolar; no celular some ao descer
   ========================================================= */
let lastY = scrollY, ticking = false;
const heroImgs = () => $$('.slide.is-active .slide-media img');
let heroVisible = true;
function onScroll() {
  ticking = false;
  const y = Math.max(0, scrollY);
  hdr.classList.toggle('is-compact', y > 40);
  if (mqMobile.matches && !open) {
    if (y > lastY + 8 && y > 120) hdr.classList.add('is-hidden');
    else if (y < lastY - 8 || y < 120) hdr.classList.remove('is-hidden');
  } else hdr.classList.remove('is-hidden');
  if (Math.abs(y - lastY) > 8) lastY = y;
  if (!LITE && heroVisible && !mqMobile.matches) heroImgs().forEach((img) => img.style.setProperty('--py', (y * 0.12).toFixed(1) + 'px'));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

/* =========================================================
   SACOLA
   Guarda só id, variação e quantidade; preços vêm sempre do catálogo.
   Nenhum dado pessoal é salvo no navegador.
   ========================================================= */
const CART_KEY = 'juniortech-sacola';
const MAX_QTY = 99;
const cartEl = $('#cart');
let itens = []; // [{ id, v, q }]

const keyOf = (id, v) => id + '|' + (v || '');
function optionOf(p, v) { return p.variacoes ? p.variacoes.opcoes.find((o) => o.nome === v) || null : null; }
function unitPrice(p, v) { const o = optionOf(p, v); return o ? o.preco : p.preco; }
function isAvailable(p, v) {
  if (p.disponivel === false && !p.variacoes) return false;
  const o = optionOf(p, v);
  return o ? o.disponivel !== false : p.disponivel !== false;
}

function loadCart() {
  let raw;
  try { raw = JSON.parse(store.get(CART_KEY) || 'null'); } catch (e) { raw = null; }
  const list = raw && raw.v === 2 && Array.isArray(raw.itens) ? raw.itens : [];
  const seen = {};
  itens = [];
  list.forEach((it) => {
    const p = it && typeof it.id === 'string' && byId[it.id];
    const q = Math.floor(Number(it && it.q));
    if (!p || !isFinite(q) || q < 1) return;
    if (p.variacoes && !optionOf(p, it.v)) return;
    if (!isAvailable(p, it.v)) return;
    const k = keyOf(it.id, it.v);
    if (seen[k]) { seen[k].q = Math.min(MAX_QTY, seen[k].q + q); return; }
    const item = { id: it.id, v: p.variacoes ? it.v : '', q: Math.min(MAX_QTY, q) };
    seen[k] = item; itens.push(item);
  });
}
function saveCart() { store.set(CART_KEY, JSON.stringify({ v: 2, itens })); }

function addItem(id, v, q = 1) {
  const p = byId[id];
  if (!p) return false;
  if (p.variacoes && !optionOf(p, v)) return false;
  if (!isAvailable(p, v)) { toast('Este produto está indisponível no momento.'); return false; }
  const it = itens.find((x) => keyOf(x.id, x.v) === keyOf(id, v));
  if (it) it.q = Math.min(MAX_QTY, it.q + q);
  else itens.push({ id, v: v || '', q: Math.min(MAX_QTY, q) });
  saveCart(); renderCart(); bump();
  return true;
}
const count = () => itens.reduce((n, it) => n + it.q, 0);

function totals(list = itens) {
  let sum = 0, priced = 0, unpriced = 0, qtd = 0;
  list.forEach((it) => {
    const u = unitPrice(byId[it.id], it.v);
    qtd += it.q;
    if (u) { sum += u * it.q; priced++; } else unpriced++;
  });
  return { sum: Math.round(sum * 100) / 100, priced, unpriced, qtd };
}

/* mensagem única com todos os itens, no formato combinado com a loja */
function buildMessage(list = itens) {
  const SEP = '————————————';
  const L = ['Olá, Júnior Tech! Gostaria de realizar um pedido.', '', '*MEU PEDIDO*', ''];
  list.forEach((it, i) => {
    const p = byId[it.id];
    const u = unitPrice(p, it.v);
    L.push(`${pad2(i + 1)} — ${p.nome}`);
    if (p.marca) L.push(`Marca: ${p.marca}`);
    if (p.modelo) L.push(`Modelo: ${p.modelo}`);
    if (it.v) L.push(`Variação: ${p.variacoes.rotulo}: ${it.v}`);
    if (p.codigo) L.push(`Código: ${p.codigo}`);
    L.push(`Quantidade: ${it.q}`);
    if (u) { L.push(`Valor unitário: ${moneyTxt(u)}`); L.push(`Subtotal: ${moneyTxt(u * it.q)}`); }
    else L.push('Valor: a consultar');
    L.push(SEP);
  });
  const t = totals(list);
  L.push('', '*RESUMO DO PEDIDO*', `Total de itens: ${t.qtd}`);
  if (t.priced && !t.unpriced) L.push(`Valor total dos produtos: ${moneyTxt(t.sum)}`);
  else if (t.priced) L.push(`Valor total dos produtos: ${moneyTxt(t.sum)} + itens a consultar`);
  L.push('', 'Gostaria de confirmar a disponibilidade e combinar a forma de pagamento e retirada ou entrega.');
  return L.join('\n');
}

/* modo demonstrativo: mostra a mensagem em vez de enviar à loja */
const previewEl = $('#preview');
function sendOrder(list, trigger) {
  const msg = buildMessage(list);
  if (DEMO && previewEl) {
    $('#previewMsg').textContent = msg;
    openPanel(previewEl, trigger, { focus: $('#previewMsg') });
    return false;
  }
  return waUrl(WA, msg);
}
if (previewEl) {
  $('#previewCopy').addEventListener('click', async (e) => {
    const t = $('#previewMsg').textContent;
    try { await navigator.clipboard.writeText(t); } catch (err) {
      const r = document.createRange(); r.selectNodeContents($('#previewMsg'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    $('span', e.currentTarget).textContent = 'Mensagem copiada';
    setTimeout(() => { $('span', e.currentTarget).textContent = 'Copiar mensagem'; }, 1800);
  });
}

function thumbFor(p, v) {
  const o = optionOf(p, v);
  const f = (o && o.foto) || p.fotos[0];
  return f
    ? `<span class="ci-thumb"><img src="${fotoSrc(f, 400)}" alt="" width="72" height="72" loading="lazy" decoding="async"></span>`
    : `<span class="ci-thumb ci-thumb-type">${esc((p.marca || CATS[p.cat].nome).slice(0, 14))}</span>`;
}

function renderBadges() {
  const n = count();
  $$('[data-count]').forEach((b) => { b.textContent = n > 99 ? '99+' : n; b.hidden = n === 0; });
  $$('[data-count-label]').forEach((l) => { l.textContent = n ? `, ${n} ${n === 1 ? 'item' : 'itens'}` : ', vazia'; });
  $('#cartHeadCount').textContent = n ? pad2(n) : '';
}
function bump() { $$('[data-count]').forEach((b) => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }); }

function renderCart() {
  renderBadges();
  const body = $('#cartBody'), foot = $('#cartFoot'), send = $('#cartSend');
  if (!itens.length) {
    body.innerHTML = `<div class="cart-empty">${icon('bag')}<b>Sua sacola está vazia</b>` +
      `<p>${PRODUTOS.length ? 'Escolha os produtos e finalize o pedido pelo WhatsApp.' : 'Nosso catálogo está sendo preparado. Consulte a disponibilidade pelo WhatsApp.'}</p>` +
      (PRODUTOS.length
        ? '<a class="btn btn-dark" href="/#produtos" data-close>Ver produtos</a>'
        : `<a class="btn btn-line" href="${waUrl(WA, msgCategoria(PAGE_CAT ? CATS[PAGE_CAT] : null))}" target="_blank" rel="noopener">${icon('wa')}<span>Consultar disponibilidade</span></a>`) +
      '</div>';
    foot.hidden = true;
    send.setAttribute('aria-disabled', 'true');
    send.removeAttribute('href');
    return;
  }
  body.innerHTML = itens.map((it) => {
    const p = byId[it.id], u = unitPrice(p, it.v), k = keyOf(it.id, it.v);
    const meta = [p.modelo && `Modelo ${p.modelo}`, it.v && `${p.variacoes.rotulo}: ${it.v}`].filter(Boolean).join(' · ');
    return `<div class="cart-item" data-key="${esc(k)}">${thumbFor(p, it.v)}` +
      '<div class="ci-main">' +
      `<p class="ci-name"><a href="${productHref(p)}">${esc(p.nome)}</a></p>` +
      (meta ? `<p class="ci-meta">${esc(meta)}</p>` : '') +
      `<p class="ci-unit">${u ? `${money(u)} <span>cada</span>` : 'Valor a consultar'}</p>` +
      '<div class="ci-row">' +
      `<div class="qty" role="group" aria-label="Quantidade de ${esc(p.nome)}">` +
      `<button type="button" data-dq="-1" data-key="${esc(k)}" aria-label="Diminuir">${icon('minus')}</button>` +
      `<output aria-live="polite">${it.q}</output>` +
      `<button type="button" data-dq="1" data-key="${esc(k)}" aria-label="Aumentar"${it.q >= MAX_QTY ? ' disabled' : ''}>${icon('plus')}</button></div>` +
      (u ? `<span class="ci-sub">${money(u * it.q)}</span>` : '<span class="ci-sub ask">a consultar</span>') +
      '</div></div>' +
      `<button type="button" class="icon-btn ci-remove" data-rm="${esc(k)}" aria-label="Remover ${esc(p.nome)}">${icon('trash')}</button>` +
      '</div>';
  }).join('');
  const t = totals();
  let sum = `<dt>Total de itens</dt><dd>${t.qtd}</dd>`;
  if (t.priced && !t.unpriced) sum += `<dt class="total">Valor total</dt><dd class="total">${money(t.sum)}</dd>`;
  else if (t.priced) sum += `<dt class="total">Valor total</dt><dd class="total">${money(t.sum)}</dd><dd class="note">Mais itens com valor a consultar.</dd>`;
  else sum += '<dt class="total">Valor total</dt><dd class="total">A consultar</dd>';
  $('#cartSum').innerHTML = sum;
  foot.hidden = false;
  send.removeAttribute('aria-disabled');
  send.href = DEMO ? '#' : waUrl(WA, buildMessage());
}

$('#cartBody').addEventListener('click', (e) => {
  const dq = e.target.closest('[data-dq]'), rm = e.target.closest('[data-rm]');
  if (!dq && !rm) return;
  const k = dq ? dq.dataset.key : rm.dataset.rm;
  const idx = itens.findIndex((x) => keyOf(x.id, x.v) === k);
  if (idx < 0) return;
  const name = byId[itens[idx].id].nome;
  if (rm) itens.splice(idx, 1);
  else {
    itens[idx].q = Math.min(MAX_QTY, itens[idx].q + Number(dq.dataset.dq));
    if (itens[idx].q < 1) itens.splice(idx, 1);
  }
  const still = itens.some((x) => keyOf(x.id, x.v) === k);
  saveCart(); renderCart(); bump();
  if (!still) { toast(`${name} saiu da sacola`); $('[data-close]', cartEl).focus(); }
  else { const b = $(`[data-key="${CSS.escape(k)}"][data-dq="${dq.dataset.dq}"]`, cartEl); if (b && !b.disabled) b.focus(); }
});
$('#cartSend').addEventListener('click', (e) => {
  if (!itens.length) { e.preventDefault(); toast('Adicione produtos à sacola para finalizar.'); return; }
  const url = sendOrder(itens, e.currentTarget); // a sacola não é limpa: abrir o WhatsApp não confirma a compra
  if (url) e.currentTarget.href = url; else e.preventDefault();
});
function openCart(trigger) { renderCart(); openPanel(cartEl, trigger); }
$$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openCart(b)));
addEventListener('storage', (e) => { if (e.key === CART_KEY) { loadCart(); renderCart(); } });

/* feedback visual ao adicionar */
function added(btn, labelEl) {
  if (!btn) return;
  btn.classList.add('added');
  const prev = btn.innerHTML;
  btn.innerHTML = labelEl ? `${icon('check')}<span>${labelEl}</span>` : icon('check');
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = prev; }, 1500);
}

/* =========================================================
   ESCOLHA RÁPIDA (secundária): variação direto do card
   ========================================================= */
const qv = $('#qv');
function openQuick(id, trigger) {
  const p = byId[id];
  if (!p) return;
  const c = CATS[p.cat];
  const firstOpt = p.variacoes ? p.variacoes.opcoes.find((o) => o.disponivel !== false) : null;
  qv.innerHTML =
    `<div class="qv-media" id="qvMain">${p.fotos.length ? productPicture(p.fotos[0], p.nome, { sizes: '(min-width: 768px) 420px, 100vw', eager: true }) : `<span class="pc-nophoto"><span class="mono">${esc(c.nome)}</span><b>${esc(p.marca || p.nome)}</b></span>`}</div>` +
    '<div class="qv-info">' +
    `<button class="icon-btn qv-close" type="button" data-close aria-label="Fechar">${icon('close')}</button>` +
    `<p class="mono qv-brand">${esc(p.marca || c.nome)}</p>` +
    `<h2 class="qv-title" id="qvTitle">${esc(p.nome)}</h2>` +
    `<p class="pc-price qv-price" id="qvPrice">${priceHTML(p)}</p>` +
    (p.variacoes ? `<fieldset class="pd-opts"><legend>${esc(p.variacoes.rotulo)}</legend><div>${p.variacoes.opcoes.map((o) =>
      `<label class="opt"><input type="radio" name="qvOpt" value="${esc(o.nome)}"${o.disponivel === false ? ' disabled' : ''}${o === firstOpt ? ' checked' : ''}><span>${esc(o.nome)}${o.disponivel === false ? '<span class="sr-only"> (indisponível)</span>' : ''}</span></label>`).join('')}</div></fieldset>` : '') +
    '<div class="pd-buyrow">' +
    `<div class="qty qty-lg" role="group" aria-label="Quantidade"><button type="button" data-qvq="-1" aria-label="Diminuir">${icon('minus')}</button><output id="qvQty">1</output><button type="button" data-qvq="1" aria-label="Aumentar">${icon('plus')}</button></div>` +
    `<button type="button" class="btn btn-accent pd-add" id="qvAdd">${icon('bag')}<span>Adicionar à sacola</span></button></div>` +
    '<p class="qv-msg" id="qvMsg" role="status"></p>' +
    `<a class="qv-more" href="${productHref(p)}">Ver detalhes do produto ${icon('arrow', 'ico ico-sm')}</a>` +
    '</div>';
  let qty = 1;
  const selOpt = () => { const r = $('input[name=qvOpt]:checked', qv); return r ? r.value : ''; };
  const sync = () => {
    const o = optionOf(p, selOpt());
    if (o && o.preco) $('#qvPrice').innerHTML = `<span class="price-now">${money(o.preco)}</span>`;
  };
  sync();
  qv.onchange = (e) => { if (e.target.name === 'qvOpt') { sync(); $('#qvMsg').textContent = ''; } };
  qv.onclick = (e) => {
    const q = e.target.closest('[data-qvq]');
    if (q) { qty = Math.max(1, Math.min(MAX_QTY, qty + Number(q.dataset.qvq))); $('#qvQty').textContent = qty; return; }
    if (e.target.closest('#qvAdd')) {
      const v = selOpt();
      if (p.variacoes && !v) { $('#qvMsg').textContent = `Escolha ${p.variacoes.rotulo.toLowerCase()} antes de adicionar.`; return; }
      if (addItem(p.id, v, qty)) {
        closePanel(true);
        toast(`${p.nome}${v ? ` (${v})` : ''} adicionado à sacola`, { label: 'Ver sacola', run: () => openCart() });
      }
    }
  };
  openPanel(qv, trigger, { focus: $('#qvAdd', qv) || $('[data-close]', qv) });
}

/* cliques nos cards */
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) {
    e.preventDefault();
    const p = byId[add.dataset.add];
    if (p && addItem(p.id, '', 1)) {
      added(add);
      toast(`${p.nome} adicionado à sacola`, { label: 'Ver sacola', run: () => openCart(add) });
    }
    return;
  }
  const q = e.target.closest('[data-quick]');
  if (q && byId[q.dataset.quick]) { e.preventDefault(); openQuick(q.dataset.quick, q); return; }
  // transição contínua da foto: catálogo → página do produto
  const vt = e.target.closest('a[data-vt]');
  if (vt && VT) {
    $$('[style*="view-transition-name"]').forEach((n) => { n.style.viewTransitionName = ''; });
    $$('.pd-slide img').forEach((n) => { n.style.viewTransitionName = 'none'; }); // um único nome por página
    const img = $('.pc-media img', vt.closest('.pc'));
    if (img) img.style.viewTransitionName = 'pd-foto';
  }
});
/* volta do produto para a lista: a foto retorna ao card de origem */
addEventListener('pagereveal', (e) => {
  try {
    if (!e.viewTransition || !window.navigation || !navigation.activation || !navigation.activation.from) return;
    const m = new URL(navigation.activation.from.url).pathname.match(/^\/produto\/([a-z0-9-]+)\/$/);
    if (!m || PAGE === 'produto') return;
    const img = $(`.pc[data-id="${m[1]}"] .pc-media img`);
    if (img) { img.style.viewTransitionName = 'pd-foto'; e.viewTransition.finished.then(() => { img.style.viewTransitionName = ''; }); }
  } catch (err) { /* sem continuidade, só o esmaecimento */ }
});
addEventListener('pageswap', (e) => {
  try {
    if (!e.viewTransition || PAGE !== 'produto') return;
    const to = e.activation && e.activation.entry && new URL(e.activation.entry.url).pathname;
    const pd = $('.pd-slide img');
    if (pd && to && !/^\/produto\//.test(to)) pd.style.viewTransitionName = 'pd-foto';
  } catch (err) { /* idem */ }
});

/* =========================================================
   CATÁLOGO: filtros, ordenação, busca e paginação
   ========================================================= */
const catalog = $('#produtos');
const state = { q: '', sel: {}, sort: 'relevancia', page: 1 };
const filtersEl = $('#filtros');
let lastGroups = [];

function matches(p, q) {
  const terms = normText(q).split(/\s+/).filter(Boolean);
  return terms.every((t) => p.busca.includes(t));
}
const relevance = relevancia(CATS);
function scope() {
  return PRODUTOS.filter((p) => (state.q ? matches(p, state.q) : true) && (PAGE_CAT ? p.cat === PAGE_CAT : true));
}

function syncURL() {
  const u = new URL(location.href);
  const keep = new URLSearchParams();
  if (state.q) keep.set('q', state.q);
  Object.entries(state.sel).forEach(([k, v]) => v.forEach((x) => keep.append(k, x)));
  if (state.sort !== 'relevancia') keep.set('ordem', state.sort);
  const s = keep.toString();
  history.replaceState(null, '', u.pathname + (s ? '?' + s : '') + u.hash);
}
function readURL() {
  const sp = new URLSearchParams(location.search);
  const keys = new Set(['categoria', 'preco', 'marca', 'cor', 'disponibilidade', ...DADOS.categorias.flatMap((c) => c.filtros)]);
  state.q = (sp.get('q') || '').slice(0, 80);
  state.sort = sp.get('ordem') || 'relevancia';
  state.sel = {};
  keys.forEach((k) => { const v = sp.getAll(k).filter(Boolean); if (v.length) state.sel[k] = v; });
}

function renderCatalog({ animate = false, keepPanel = false } = {}) {
  if (!catalog) return;
  const body = $('#catalogBody'), more = $('#moreBtn'), countEl = $('#resultCount');
  const base = scope();
  const gs = grupos(base, { pageCat: PAGE_CAT, cats: CATS, rotulos: DADOS.rotulos });
  lastGroups = gs;
  // descarta seleções que não existem mais neste conjunto
  Object.keys(state.sel).forEach((k) => {
    const g = gs.find((x) => x.key === k);
    state.sel[k] = g ? state.sel[k].filter((v) => g.opcoes.some((o) => o.v === v)) : [];
    if (!state.sel[k].length) delete state.sel[k];
  });
  const ord = opcoesOrdem(base);
  if (!ord.some(([v]) => v === state.sort)) state.sort = 'relevancia';
  const list = ordenar(aplicar(base, state.sel), state.sort, CATS);
  const nAtivos = contaAtivos(state.sel);

  // painel e barra
  const temFiltros = gs.length > 0;
  $('#catLayout').classList.toggle('has-filters', temFiltros);
  filtersEl.hidden = !temFiltros;
  if (!keepPanel) $('#filtrosBody').innerHTML = painelHTML(gs, state.sel, base);
  $('#filtrosVer').textContent = `Ver ${contagem(list.length)}`;
  const tb = $('#toolbar');
  tb.hidden = !PRODUTOS.length;
  const fb = $('[data-open-filters]', tb);
  fb.hidden = !temFiltros;
  const fc = $('[data-fcount]', fb); fc.textContent = nAtivos; fc.hidden = !nAtivos;
  $('#ftags').innerHTML = ativosHTML(gs, state.sel);
  const oldSort = $('.sort', tb);
  const sortHTML = ordemHTML(ord, state.sort);
  if (oldSort) oldSort.outerHTML = sortHTML || ''; else if (sortHTML) tb.insertAdjacentHTML('beforeend', sortHTML);
  if (!sortHTML && $('.sort', tb)) $('.sort', tb).remove();

  // título
  const title = $('#catalogTitle');
  if (state.q) title.textContent = `Resultados para “${state.q}”`;
  else title.textContent = PAGE_CAT ? CATS[PAGE_CAT].nome : 'Produtos';
  if (state.q) title.classList.remove('sr-only'); else if (PAGE_CAT) title.classList.add('sr-only');

  let html = state.q ? `<p class="search-note">Busca: <b>${esc(state.q)}</b> <button type="button" data-clear-q>Limpar busca</button></p>` : '';
  if (!PRODUTOS.length && !state.q) {
    html = emBreveHTML(PAGE_CAT ? CATS[PAGE_CAT] : null, WA);
  } else if (!list.length) {
    const pageCat = PAGE_CAT ? CATS[PAGE_CAT] : null;
    if (!state.q && !nAtivos && pageCat) html = emBreveHTML(pageCat, WA);
    else if (nAtivos && base.length) {
      html += '<div class="soon soon-sm"><p class="mono soon-tag">Filtros</p><h2 class="soon-title">Nenhum produto com esses filtros.</h2>' +
        '<p class="soon-text">Remova algum filtro para ver mais opções.</p><button type="button" class="btn btn-line" data-clear-f>Limpar filtros</button></div>';
    } else {
      const catHits = state.q ? DADOS.categorias.filter((c) => normText(c.nome + ' ' + c.descricao).includes(normText(state.q).split(/\s+/)[0] || '#')) : [];
      html += '<div class="soon">' +
        `<p class="mono soon-tag">Busca</p>` +
        `<h2 class="soon-title">Nenhum produto encontrado para “${esc(state.q)}”.</h2>` +
        `<p class="soon-text">${PRODUTOS.length ? 'Tente outra palavra ou pergunte pelo WhatsApp: nem tudo que tem na loja está no site.' : 'Estamos preparando nosso catálogo. Consulte a disponibilidade pelo WhatsApp.'}</p>` +
        (catHits.length ? `<div class="soon-cats">${catHits.map((c) => `<a class="chip" href="/${c.id}/">${esc(c.nome)}</a>`).join('')}</div>` : '') +
        `<a class="btn btn-line" target="_blank" rel="noopener" href="${waUrl(WA, `Olá! Procurei "${state.q}" no site da Júnior Tech. Vocês têm disponível?`)}">${icon('wa')}<span>Consultar disponibilidade</span></a>` +
        '</div>';
    }
  } else {
    const shown = list.slice(0, state.page * DADOS.porPagina);
    html += `<div class="grid${animate && !LITE ? ' enter' : ''}">${shown.map((p, i) => productCard(p, CATS, i)).join('')}</div>`;
  }
  body.innerHTML = html;
  more.hidden = list.length <= state.page * DADOS.porPagina;
  countEl.textContent = list.length ? contagem(list.length) : '';
}

function refresh(opts = {}) { state.page = 1; syncURL(); renderCatalog({ animate: true, ...opts }); }

if (catalog) {
  // filtros: marcar/desmarcar atualiza na hora
  filtersEl.addEventListener('change', (e) => {
    const i = e.target.closest('input[data-g]');
    if (!i) return;
    const k = i.dataset.g, v = i.value;
    const cur = new Set(state.sel[k] || []);
    if (i.checked) cur.add(v); else cur.delete(v);
    if (cur.size) state.sel[k] = [...cur]; else delete state.sel[k];
    const sel = `input[data-g="${CSS.escape(k)}"][value="${CSS.escape(v)}"]`;
    refresh();
    const again = $(sel, filtersEl); if (again) again.focus({ preventScroll: true });
  });
  catalog.addEventListener('click', (e) => {
    const rmf = e.target.closest('[data-rmf]');
    if (rmf) {
      const k = rmf.dataset.rmf;
      state.sel[k] = (state.sel[k] || []).filter((x) => x !== rmf.dataset.v);
      if (!state.sel[k].length) delete state.sel[k];
      refresh();
      const next = $('[data-rmf]', catalog) || $('[data-sort]', catalog) || $('#catalogBody'); if (next && next.focus) next.focus();
      return;
    }
    if (e.target.closest('[data-clear-f]')) { state.sel = {}; refresh(); return; }
    if (e.target.closest('[data-clear-q]')) { setQuery(''); return; }
    const ob = e.target.closest('[data-open-filters]');
    if (ob) {
      if (mqSheet.matches) openPanel(filtersEl, ob, { focus: $('input', filtersEl) || $('[data-close]', filtersEl) });
      else { const first = $('input', filtersEl); if (first) first.focus(); }
    }
  });
  catalog.addEventListener('change', (e) => {
    if (e.target.matches('[data-sort]')) { state.sort = e.target.value; refresh(); const s = $('[data-sort]', catalog); if (s) s.focus(); }
  });
  $('#moreBtn').addEventListener('click', () => {
    const before = $$('.pc', catalog).length;
    state.page++; renderCatalog();
    const next = $$('#catalogBody .pc', catalog)[before]; if (next) $('.pc-name a', next).focus();
  });
  // ao sair do celular com a folha aberta, devolve o painel ao layout
  mqSheet.addEventListener('change', () => { if (open && open.el === filtersEl) closePanel(true); });
}

/* =========================================================
   BUSCA com sugestões do catálogo
   ========================================================= */
function setQuery(q, scroll) {
  q = q.trim().slice(0, 80);
  if (!catalog || PAGE !== 'inicio') { location.href = '/?q=' + encodeURIComponent(q) + '#produtos'; return; }
  state.q = q; state.sel = {};
  $$('#q, #q2').forEach((i) => { i.value = q; });
  state.page = 1; syncURL();
  if (q) history.replaceState(null, '', location.pathname + location.search + '#produtos');
  renderCatalog({ animate: true });
  if (scroll) catalog.scrollIntoView({ behavior: LITE ? 'auto' : 'smooth', block: 'start' });
}

function hilite(text, q) {
  const t = normText(q).trim();
  if (!t) return esc(text);
  const n = normText(text), i = n.indexOf(t.split(/\s+/)[0]);
  if (i < 0) return esc(text);
  const len = t.split(/\s+/)[0].length;
  return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + len)) + '</mark>' + esc(text.slice(i + len));
}
const catThumb = (id, banner) => banner ? `<span class="sugg-thumb"><img src="/assets/img/b/cat-${id}-t-360.webp" alt="" width="40" height="50" loading="lazy"></span>` : '<span class="sugg-thumb sugg-thumb-type">+</span>';

function bindSearch(form, input, list, { sheet = false } = {}) {
  let active = -1, opts = [];
  const close = () => { if (!sheet) list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; };
  const go = (href) => { close(); if (open) closePanel(true); location.href = href; };
  function render() {
    const q = input.value.trim();
    const nq = normText(q);
    let html = '';
    if (!q) {
      html = '<p class="mono sugg-group">Categorias</p>' + DADOS.categorias.map((c, i) =>
        `<a class="sugg-opt" role="option" id="${list.id}-${i}" href="/${c.id}/">${catThumb(c.id, c.banner)}<span>${esc(c.nome)}</span></a>`).join('');
    } else {
      const cats = DADOS.categorias.filter((c) => normText(c.nome + ' ' + c.descricao).includes(nq.split(/\s+/)[0]));
      const prods = PRODUTOS.filter((p) => matches(p, q)).sort(relevance).slice(0, 6);
      let i = 0;
      if (prods.length) {
        html += '<p class="mono sugg-group">Produtos</p>' + prods.map((p) =>
          `<a class="sugg-opt" role="option" id="${list.id}-${i++}" href="${productHref(p)}">` +
          `<span class="sugg-thumb">${p.fotos[0] ? `<img src="${fotoSrc(p.fotos[0], 400)}" alt="" width="40" height="40" loading="lazy">` : ''}</span>` +
          `<span>${hilite(p.nome, q)}<small>${esc(CATS[p.cat].nome)}${priceOf(p) ? ' · ' + money(priceOf(p)) : ''}</small></span></a>`).join('');
      }
      if (cats.length) {
        html += '<p class="mono sugg-group">Categorias</p>' + cats.map((c) =>
          `<a class="sugg-opt" role="option" id="${list.id}-${i++}" href="/${c.id}/">${catThumb(c.id, c.banner)}<span>${hilite(c.nome, q)}</span></a>`).join('');
      }
      if (!prods.length) {
        html += `<p class="sugg-empty">${PRODUTOS.length ? 'Nenhum produto com esse nome no site.' : 'Nosso catálogo está sendo preparado.'} <a href="${waUrl(WA, `Olá! Procurei "${q}" no site da Júnior Tech. Vocês têm disponível?`)}" target="_blank" rel="noopener">Perguntar no WhatsApp</a></p>`;
      } else {
        html += `<button type="submit" class="sugg-all" role="option" id="${list.id}-${i++}">Ver todos os resultados ${icon('arrow')}</button>`;
      }
    }
    list.innerHTML = html;
    opts = $$('[role=option]', list);
    active = -1;
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  function move(d) {
    if (!opts.length) return;
    active = (active + d + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute('aria-selected', i === active ? 'true' : 'false'));
    input.setAttribute('aria-activedescendant', opts[active].id);
    opts[active].scrollIntoView({ block: 'nearest' });
  }
  let t;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 90); });
  input.addEventListener('focus', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Escape' && !sheet) { close(); }
    else if (e.key === 'Enter' && active > -1 && opts[active].tagName === 'A') { e.preventDefault(); go(opts[active].href); }
  });
  list.addEventListener('mousedown', (e) => { if (e.target.closest('[role=option]')) e.preventDefault(); });
  list.addEventListener('click', (e) => {
    const o = e.target.closest('a[role=option]');
    if (o && o.target !== '_blank') { e.preventDefault(); go(o.href); }
  });
  if (!sheet) {
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) close(); });
    form.addEventListener('focusout', (e) => { if (!form.contains(e.relatedTarget)) close(); });
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    close(); input.blur();
    if (open) closePanel(true);
    setQuery(q, true);
  });
  return render;
}
bindSearch($('#searchForm'), $('#q'), $('#sugg'));
const renderSheet = bindSearch($('#searchForm2'), $('#q2'), $('#sugg2'), { sheet: true });
$$('[data-open-search]').forEach((b) => b.addEventListener('click', () => {
  if (open && open.el.id === 'searchSheet') return closePanel();
  renderSheet();
  openPanel($('#searchSheet'), b, { focus: $('#q2') });
}));
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !open && !/input|textarea|select/i.test(document.activeElement.tagName)) {
    e.preventDefault();
    if (mqMobile.matches) $('[data-open-search]').click(); else $('#q').focus();
  }
});

/* =========================================================
   PÁGINA DO PRODUTO: galeria, ampliação e compra
   ========================================================= */
const pdBuy = $('#pdBuy');
if (PAGE === 'produto') {
  const p = byId[document.body.dataset.produto];
  const gal = $('[data-gallery]');
  const fotos = gal ? gal.dataset.fotos.split('|') : [];
  const track = $('#pdTrack');
  let cur = 0;

  /* galeria: trilho com rolagem nativa (gestos naturais no celular) */
  function setActive(i) {
    cur = i;
    $$('.pd-thumb').forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    $$('.pd-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  }
  function goTo(i, smooth = true) {
    if (!track) return;
    i = Math.max(0, Math.min(fotos.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !LITE ? 'smooth' : 'auto' });
    setActive(i);
  }
  if (track && fotos.length > 1) {
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== cur) setActive(i); });
    }, { passive: true });
    $$('.pd-thumb').forEach((b) => b.addEventListener('click', () => goTo(Number(b.dataset.thumb))));
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') goTo(cur + 1); if (e.key === 'ArrowLeft') goTo(cur - 1); });
  }

  /* lupa no desktop: a foto de 1200 px só carrega ao passar o mouse */
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  $$('.pd-zoombtn').forEach((btn) => {
    const i = Number(btn.dataset.zoom);
    let lens = null;
    btn.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !fine.matches || LITE) return;
      if (!lens) {
        lens = document.createElement('img');
        lens.className = 'pd-lens'; lens.alt = ''; lens.decoding = 'async';
        lens.src = fotoSrc(fotos[i], 1200);
        btn.appendChild(lens);
      }
      btn.classList.add('lens-on');
    });
    btn.addEventListener('pointermove', (e) => {
      if (!lens) return;
      const r = btn.getBoundingClientRect();
      lens.style.transformOrigin = `${((e.clientX - r.left) / r.width * 100).toFixed(1)}% ${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`;
    });
    btn.addEventListener('pointerleave', () => btn.classList.remove('lens-on'));
    btn.addEventListener('click', () => openZoom(i, btn));
  });

  /* foto ampliada em tela cheia (1200 px, sob demanda) */
  const zoom = $('#zoom'), zimg = $('#zoomImg'), zstage = $('#zoomStage');
  let zi = 0;
  function showZoom(i) {
    zi = (i + fotos.length) % fotos.length;
    zstage.classList.remove('zoomed');
    zimg.src = fotoSrc(fotos[zi], 1200);
    zimg.alt = `${p.nome}, foto ${zi + 1} de ${fotos.length}`;
    $('#zoomCount').textContent = fotos.length > 1 ? `${zi + 1} / ${fotos.length}` : '';
  }
  function openZoom(i, trigger) {
    if (!zoom || !fotos.length) return;
    showZoom(i);
    openPanel(zoom, trigger, { focus: $('[data-zoom-close]', zoom) });
  }
  if (zoom) {
    zoom.addEventListener('click', (e) => {
      const s = e.target.closest('[data-zoom-step]');
      if (s) { showZoom(zi + Number(s.dataset.zoomStep)); return; }
      if (e.target.closest('[data-zoom-close]')) { closePanel(); goTo(zi, false); return; }
      if (e.target === zimg) {
        const r = zimg.getBoundingClientRect();
        zimg.style.transformOrigin = `${((e.clientX - r.left) / r.width * 100).toFixed(1)}% ${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`;
        zstage.classList.toggle('zoomed');
      } else if (e.target === zstage || e.target === zoom) { closePanel(); }
    });
    zoom.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') showZoom(zi + 1);
      if (e.key === 'ArrowLeft') showZoom(zi - 1);
    });
    let sx = null;
    zoom.addEventListener('touchstart', (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    zoom.addEventListener('touchend', (e) => {
      if (sx === null || zstage.classList.contains('zoomed') || fotos.length < 2) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showZoom(zi + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  }

  /* compra */
  if (pdBuy && p) {
    let qty = 1;
    const selOpt = () => { const r = $('input[name=pdOpt]:checked', pdBuy); return r ? r.value : ''; };
    const msg = $('#pdMsg');
    pdBuy.addEventListener('change', (e) => {
      if (e.target.name !== 'pdOpt') return;
      const o = optionOf(p, e.target.value);
      $('#pdOptName').textContent = e.target.value;
      if (o && o.preco) $('#pdPrice').innerHTML = `<span class="price-now">${money(o.preco)}</span>`;
      if (o && o.foto && fotos.includes(o.foto)) goTo(fotos.indexOf(o.foto));
      msg.textContent = '';
    });
    pdBuy.addEventListener('click', (e) => {
      const q = e.target.closest('[data-pdq]');
      if (q) { qty = Math.max(1, Math.min(MAX_QTY, qty + Number(q.dataset.pdq))); $('#pdQty').textContent = qty; return; }
      const w = e.target.closest('#pdWa');
      if (w) {
        const v = selOpt();
        if (p.variacoes && !v) { msg.textContent = `Escolha ${p.variacoes.rotulo.toLowerCase()} antes de continuar.`; return; }
        const url = sendOrder([{ id: p.id, v, q: qty }], w);
        if (url) window.open(url, '_blank', 'noopener');
      }
    });
    pdBuy.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = selOpt();
      if (p.variacoes && !v) { msg.textContent = `Escolha ${p.variacoes.rotulo.toLowerCase()} antes de adicionar.`; return; }
      if (addItem(p.id, v, qty)) {
        added($('#pdAdd'), 'Adicionado');
        toast(`${p.nome}${v ? ` (${v})` : ''} adicionado à sacola`, { label: 'Ver sacola', run: () => openCart($('#pdAdd')) });
      }
    });
  }
}

/* =========================================================
   ABERTURA: troca manual + automática discreta
   ========================================================= */
const hero = $('#hero');
if (hero) {
  const slides = $$('.slide', hero), dots = $$('.hero-dot', hero);
  const DUR = 7000;
  let cur = 0, timer = null, paused = false, inView = true;
  const autoOn = slides.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  hero.style.setProperty('--dur', DUR + 'ms');
  hero.classList.add('first');

  function hydrate(s) {
    if (!s || s.dataset.ready) return;
    s.dataset.ready = '1';
    $$('[data-srcset]', s).forEach((n) => { n.srcset = n.dataset.srcset; n.removeAttribute('data-srcset'); });
    $$('img[data-src]', s).forEach((n) => { n.src = n.dataset.src; n.removeAttribute('data-src'); });
  }
  slides[0].dataset.ready = '1';
  function show(i) {
    hero.classList.remove('first');
    cur = (i + slides.length) % slides.length;
    hydrate(slides[cur]);
    slides.forEach((s, k) => {
      const on = k === cur;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      $$('a', s).forEach((a) => { a.tabIndex = on ? 0 : -1; });
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', k === cur ? 'true' : 'false'));
    hydrate(slides[(cur + 1) % slides.length]);
    restart();
  }
  function restart() {
    clearTimeout(timer);
    hero.classList.toggle('auto', autoOn);
    const d = $('.hero-dot[aria-current=true] i', hero);
    if (d) { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
    if (!autoOn) return;
    tick(DUR);
  }
  let started = 0, remaining = DUR;
  function tick(ms) {
    clearTimeout(timer);
    started = Date.now(); remaining = ms;
    if (paused || !inView || document.hidden) return;
    timer = setTimeout(() => show(cur + 1), ms);
  }
  function pause() { if (paused) return; paused = true; hero.classList.add('paused'); clearTimeout(timer); remaining = Math.max(0, remaining - (Date.now() - started)); }
  function resume() { if (!paused) return; paused = false; hero.classList.remove('paused'); if (autoOn) tick(remaining || DUR); }
  hero.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]'), s = e.target.closest('[data-step]');
    if (g) show(Number(g.dataset.go));
    if (s) show(cur + Number(s.dataset.step));
  });
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pause(); });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') resume(); });
  hero.addEventListener('focusin', pause);
  hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget)) resume(); });
  hero.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  let sx = null, sy = null;
  hero.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) show(cur + (dx < 0 ? 1 : -1));
    sx = null;
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else resume(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      inView = heroVisible = en.isIntersecting;
      if (inView) { if (!paused && autoOn) tick(remaining || DUR); hero.classList.remove('paused'); }
      else { clearTimeout(timer); hero.classList.add('paused'); }
    }, { threshold: 0.25 }).observe(hero);
  }
  const later = () => hydrate(slides[1]);
  if (document.readyState === 'complete') setTimeout(later, 1200); else addEventListener('load', () => setTimeout(later, 1200));
  if (autoOn) restart();
}

/* =========================================================
   ORÇAMENTO DA ASSISTÊNCIA (nada é enviado ao site)
   ========================================================= */
const svcForm = $('#svcForm');
if (svcForm) {
  const AP = DADOS.loja.assistencia;
  const sel = $('#svcServico');
  svcForm.addEventListener('change', (e) => {
    if (e.target.name !== 'aparelho') return;
    const a = AP.find((x) => x.id === e.target.value);
    sel.innerHTML = a.servicos.map((s) => `<option>${esc(s)}</option>`).join('') + '<option value="">Outro / não sei</option>';
  });
  svcForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(svcForm);
    const a = AP.find((x) => x.id === f.get('aparelho'));
    const clean = (v, n) => String(v || '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, n);
    const modelo = clean(f.get('modelo'), 80), servico = clean(f.get('servico'), 80), problema = clean(f.get('problema'), 500);
    const err = $('#svcError');
    if (!servico && !problema) { err.textContent = 'Escolha o serviço ou descreva o problema.'; err.hidden = false; svcForm.problema.focus(); return; }
    err.hidden = true;
    const L = ['Olá, Júnior Tech! Gostaria de um orçamento de assistência técnica.', '', `Aparelho: ${a ? a.nome : ''}`];
    if (modelo) L.push(`Marca e modelo: ${modelo}`);
    if (servico) L.push(`Serviço: ${servico}`);
    if (problema) L.push(`Problema: ${problema}`);
    window.open(waUrl(WA, L.join('\n')), '_blank', 'noopener');
  });
}

/* =========================================================
   LOJA: status pelo horário regular e vídeo sob demanda
   ========================================================= */
const openNow = $('#openNow');
if (openNow) {
  try {
    const H = JSON.parse($('#horario').textContent);
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: H.tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    const now = Number(parts.hour) * 60 + Number(parts.minute);
    const mins = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
    const today = H.h.find((x) => x.dias.includes(day));
    const isOpen = !!today && now >= mins(today.abre) && now < mins(today.fecha);
    openNow.textContent = isOpen ? `Aberto agora · fecha às ${today.fecha.replace(':00', 'h')}` : 'Fechado agora';
    openNow.classList.toggle('open', isOpen);
    openNow.hidden = false;
  } catch (e) { /* sem status */ }
}
const play = $('[data-video]');
if (play) {
  play.addEventListener('click', () => {
    const fig = $('#storeMedia');
    const v = document.createElement('video');
    v.src = play.dataset.video; v.controls = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
    v.setAttribute('aria-label', play.textContent.trim());
    v.poster = ($('img', fig) || {}).currentSrc || '';
    fig.replaceChildren(v);
    v.play().catch(() => {});
    v.focus();
  });
}

/* =========================================================
   RODAPÉ: grupos recolhidos no celular, abertos no desktop
   ========================================================= */
const fgs = $$('.ftr .fg');
function syncFooter() { fgs.forEach((d) => { d.open = !mqMobile.matches; }); }
syncFooter();
mqMobile.addEventListener('change', syncFooter);
fgs.forEach((d) => $('summary', d).addEventListener('click', (e) => { if (!mqMobile.matches) e.preventDefault(); }));

/* =========================================================
   PRIVACIDADE: limpar dados salvos e consentimento
   ========================================================= */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-limpar-dados]');
  if (!b) return;
  store.del(CART_KEY); store.del(CONSENT_KEY);
  itens = []; renderCart();
  const okEl = $('[data-limpar-ok]'); if (okEl) okEl.textContent = 'Dados removidos deste navegador.';
});
const CONSENT_KEY = 'juniortech-consentimento';
const consentEl = $('#consent');
if (consentEl && DADOS.consent.length) {
  let saved = null;
  try { saved = JSON.parse(store.get(CONSENT_KEY) || 'null'); } catch (e) { saved = null; }
  const apply = (cats) => { root.dataset.consent = Object.keys(cats).filter((k) => cats[k]).join(' '); dispatchEvent(new CustomEvent('jt:consentimento', { detail: cats })); };
  const save = (cats) => { store.set(CONSENT_KEY, JSON.stringify({ v: 1, cats, data: new Date().toISOString().slice(0, 10) })); apply(cats); consentEl.hidden = true; };
  const showBanner = (custom) => {
    consentEl.hidden = false;
    $('#consentOpts').hidden = !custom;
    $('[data-consent-act="salvar"]', consentEl).hidden = !custom;
    $('[data-consent-act="personalizar"]', consentEl).hidden = !!custom;
    $$('[data-consent]', consentEl).forEach((c) => { c.checked = !!(saved && saved.cats && saved.cats[c.dataset.consent]); });
  };
  if (saved && saved.v === 1) apply(saved.cats); else showBanner(false);
  consentEl.addEventListener('click', (e) => {
    const a = e.target.closest('[data-consent-act]');
    if (!a) return;
    const all = (v) => Object.fromEntries(DADOS.consent.map((k) => [k, v]));
    if (a.dataset.consentAct === 'aceitar') save(all(true));
    else if (a.dataset.consentAct === 'recusar') save(all(false));
    else if (a.dataset.consentAct === 'personalizar') { showBanner(true); $('[data-consent]', consentEl).focus(); }
    else if (a.dataset.consentAct === 'salvar') save(Object.fromEntries($$('[data-consent]', consentEl).map((c) => [c.dataset.consent, c.checked])));
    saved = JSON.parse(store.get(CONSENT_KEY) || 'null');
  });
  $$('[data-consent-open]').forEach((b) => b.addEventListener('click', () => { showBanner(true); $('[data-consent]', consentEl).focus(); }));
}

/* =========================================================
   ENTRADA SUAVE (somente abaixo da dobra; o conteúdo nunca
   depende da animação para aparecer)
   ========================================================= */
if (!LITE && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.cats .sec-head, .ct-grid, .catalog .sec-head, #catalogBody .grid, .related .grid, .svc-card, .store-media, .store-info, .ftr-card, .pd-sec, .legal-text section').forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('rv'); io.observe(el); }
  });
}

/* ---------- início ---------- */
loadCart();
renderBadges();
if (catalog && PRODUTOS.length) {
  readURL();
  const custom = state.q || state.sort !== 'relevancia' || contaAtivos(state.sel);
  if (custom) {
    $$('#q, #q2').forEach((i) => { i.value = state.q; });
    renderCatalog();
  }
}
onScroll();
