/* =========================================================
   JÚNIOR TECH · interações do site
   Catálogo, busca, ficha do produto, sacola + WhatsApp, abertura,
   orçamento da assistência e loja. Sem dependências.
   ========================================================= */
import DADOS from 'virtual:dados';
import { normText } from './normalizar.js';
import { esc, icon, money, moneyTxt, waUrl, productCard, productPicture, priceHTML, emBreveHTML, msgCategoria, msgProduto, pad2 } from './templates.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const root = document.documentElement;
const LITE = root.classList.contains('lite');
const WA = DADOS.loja.wa.numero;
const CATS = Object.fromEntries(DADOS.categorias.map((c) => [c.id, c]));
const PRODUTOS = DADOS.produtos;
const byId = Object.fromEntries(PRODUTOS.map((p) => [p.id, p]));
const PAGE = document.body.dataset.page;
const PAGE_CAT = document.body.dataset.cat || null;
const mqMobile = matchMedia('(max-width: 767px)');
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* modo privado: segue sem salvar */ } }
};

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
   PAINÉIS: categorias, busca (celular), sacola, ficha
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
  const { el, trigger, modal } = open;
  open = null;
  el.classList.remove('open');
  scrim.classList.remove('open');
  setTriggers(el, false);
  document.body.classList.remove('lock');
  const done = () => { if (!el.classList.contains('open')) el.hidden = true; if (!open) scrim.hidden = true; };
  setTimeout(done, LITE ? 0 : 400);
  if (!silent && trigger && trigger.focus) trigger.focus({ preventScroll: true });
  if (modal && el.id === 'qv') clearProductParam();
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
  // parallax leve só enquanto a abertura está visível
  if (!LITE && heroVisible && !mqMobile.matches) heroImgs().forEach((img) => img.style.setProperty('--py', (y * 0.12).toFixed(1) + 'px'));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

/* =========================================================
   SACOLA
   Guarda só id, variação e quantidade; preços vêm sempre do catálogo.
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
    const p = it && byId[it.id];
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

function totals() {
  let sum = 0, priced = 0, unpriced = 0;
  itens.forEach((it) => {
    const u = unitPrice(byId[it.id], it.v);
    if (u) { sum += u * it.q; priced++; } else unpriced++;
  });
  return { sum: Math.round(sum * 100) / 100, priced, unpriced, qtd: count() };
}

function buildMessage() {
  const SEP = '————————————';
  const L = ['Olá, Júnior Tech! Gostaria de realizar um pedido.', '', '*MEU PEDIDO*', ''];
  itens.forEach((it, i) => {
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
  const t = totals();
  L.push('', '*RESUMO DO PEDIDO*', `Total de itens: ${t.qtd}`);
  if (t.priced && !t.unpriced) L.push(`Valor total dos produtos: ${moneyTxt(t.sum)}`);
  else if (t.priced) L.push(`Valor total dos produtos: ${moneyTxt(t.sum)} + itens a consultar`);
  L.push('', 'Gostaria de confirmar a disponibilidade e combinar a forma de pagamento e retirada ou entrega.');
  return L.join('\n');
}

function thumbFor(p, v) {
  const o = optionOf(p, v);
  const f = (o && o.foto) || p.fotos[0];
  return f
    ? `<span class="ci-thumb"><img src="/assets/img/p/${esc(f)}-360.webp" alt="" width="72" height="72" loading="lazy" decoding="async"></span>`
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
      `<p class="ci-name">${esc(p.nome)}</p>` +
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
  send.href = waUrl(WA, buildMessage());
}

$('#cartBody').addEventListener('click', (e) => {
  const dq = e.target.closest('[data-dq]'), rm = e.target.closest('[data-rm]');
  if (!dq && !rm) return;
  const k = (dq || rm).dataset.key || rm.dataset.rm;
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
  e.currentTarget.href = waUrl(WA, buildMessage()); // sacola não é limpa: abrir o WhatsApp não confirma a compra
});
function openCart(trigger) { renderCart(); openPanel(cartEl, trigger); }
$$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openCart(b)));
addEventListener('storage', (e) => { if (e.key === CART_KEY) { loadCart(); renderCart(); } });

/* =========================================================
   FICHA DO PRODUTO (escolha de variação e quantidade)
   ========================================================= */
const qv = $('#qv');
function clearProductParam() {
  const u = new URL(location.href);
  if (u.searchParams.has('produto')) { u.searchParams.delete('produto'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
}
function openProduct(id, trigger) {
  const p = byId[id];
  if (!p) return;
  const c = CATS[p.cat];
  const fotos = p.fotos.length ? p.fotos : [];
  const firstOpt = p.variacoes ? p.variacoes.opcoes.find((o) => o.disponivel !== false) : null;
  const ids = [p.modelo && `Modelo ${p.modelo}`, p.codigo && `Cód. ${p.codigo}`].filter(Boolean);
  qv.innerHTML =
    '<div class="qv-media">' +
    `<div class="qv-main" id="qvMain">${fotos.length ? productPicture(fotos[0], p.nome, { sizes: '(min-width: 768px) 470px, 100vw', eager: true }) : `<span class="pc-nophoto"><span class="mono">${esc(c.nome)}</span><b>${esc(p.marca || p.nome)}</b><span class="mono">Foto em breve</span></span>`}</div>` +
    (fotos.length > 1 ? `<div class="qv-thumbs" role="group" aria-label="Fotos">${fotos.map((f, i) => `<button type="button" data-foto="${esc(f)}" aria-label="Foto ${i + 1}"${i ? '' : ' aria-current="true"'}><img src="/assets/img/p/${esc(f)}-360.webp" alt="" loading="lazy"></button>`).join('')}</div>` : '') +
    '</div>' +
    '<div class="qv-info">' +
    `<button class="icon-btn qv-close" type="button" data-close aria-label="Fechar">${icon('close')}</button>` +
    `<p class="mono qv-brand">${esc(p.marca || c.nome)}</p>` +
    `<h2 class="qv-title" id="qvTitle">${esc(p.nome)}</h2>` +
    (ids.length ? `<p class="mono qv-ids">${ids.map(esc).join('<span aria-hidden="true">·</span>')}</p>` : '') +
    `<p class="pc-price qv-price" id="qvPrice">${priceHTML(p)}</p>` +
    (p.disponivel === true ? '<p class="pc-stock">Disponível</p>' : p.disponivel === false ? '<p class="pc-stock off">Indisponível</p>' : '') +
    (p.variacoes ? `<fieldset class="qv-opts"><legend>${esc(p.variacoes.rotulo)}</legend><div>${p.variacoes.opcoes.map((o) =>
      `<label class="opt"><input type="radio" name="qvOpt" value="${esc(o.nome)}"${o.disponivel === false ? ' disabled' : ''}${o === firstOpt ? ' checked' : ''}><span>${esc(o.nome)}${o.disponivel === false ? '<span class="sr-only"> (indisponível)</span>' : ''}</span></label>`).join('')}</div></fieldset>` : '') +
    (p.disponivel === false ? '' :
      '<div class="qv-buy">' +
      `<div class="qty" role="group" aria-label="Quantidade"><button type="button" data-qvq="-1" aria-label="Diminuir">${icon('minus')}</button><output id="qvQty">1</output><button type="button" data-qvq="1" aria-label="Aumentar">${icon('plus')}</button></div>` +
      `<button type="button" class="btn btn-dark" id="qvAdd">${icon('bag')}<span>Adicionar à sacola</span></button></div>`) +
    '<p class="qv-msg" id="qvMsg" role="status"></p>' +
    (p.descricao ? `<p class="qv-desc">${esc(p.descricao)}</p>` : '') +
    (p.compat.length ? `<div class="qv-compat"><h3>Compatibilidade</h3><ul>${p.compat.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '') +
    `<a class="qv-ask" href="${waUrl(WA, msgProduto(p))}" target="_blank" rel="noopener">${icon('wa')}Perguntar sobre este produto</a>` +
    '</div>';
  let qty = 1;
  const selOpt = () => { const r = $('input[name=qvOpt]:checked', qv); return r ? r.value : ''; };
  const syncPrice = () => {
    if (!p.variacoes) return;
    const o = optionOf(p, selOpt());
    if (o && o.preco) $('#qvPrice').innerHTML = `<span class="price-now">${money(o.preco)}</span>`;
    if (o && o.foto) $('#qvMain').innerHTML = productPicture(o.foto, p.nome, { sizes: '(min-width: 768px) 470px, 100vw', eager: true });
  };
  syncPrice();
  qv.onchange = (e) => { if (e.target.name === 'qvOpt') { syncPrice(); $('#qvMsg').textContent = ''; } };
  qv.onclick = (e) => {
    const q = e.target.closest('[data-qvq]');
    if (q) { qty = Math.max(1, Math.min(MAX_QTY, qty + Number(q.dataset.qvq))); $('#qvQty').textContent = qty; return; }
    const f = e.target.closest('[data-foto]');
    if (f) {
      $('#qvMain').innerHTML = productPicture(f.dataset.foto, p.nome, { sizes: '(min-width: 768px) 470px, 100vw', eager: true });
      $$('[data-foto]', qv).forEach((b) => b.setAttribute('aria-current', b === f ? 'true' : 'false'));
      return;
    }
    if (e.target.closest('#qvAdd')) {
      const v = selOpt();
      if (p.variacoes && !v) { $('#qvMsg').textContent = `Escolha ${p.variacoes.rotulo.toLowerCase()} antes de adicionar.`; return; }
      if (addItem(p.id, v, qty)) {
        closePanel(true);
        toast(`${p.nome}${v ? ` (${v})` : ''} adicionado à sacola`, { label: 'Ver sacola', run: () => openCart() });
      }
    }
  };
  const u = new URL(location.href);
  u.searchParams.set('produto', p.id);
  history.replaceState(null, '', u.pathname + u.search + u.hash);
  openPanel(qv, trigger, { focus: $('#qvAdd', qv) || $('[data-close]', qv) });
}

/* cliques nos cards (adicionar direto ou abrir ficha) */
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) {
    e.preventDefault();
    const p = byId[add.dataset.add];
    if (p && addItem(p.id, '', 1)) {
      add.classList.add('added');
      add.innerHTML = icon('check');
      clearTimeout(add._t);
      add._t = setTimeout(() => { add.classList.remove('added'); add.innerHTML = icon('plus'); }, 1400);
      toast(`${p.nome} adicionado à sacola`, { label: 'Ver sacola', run: () => openCart(add) });
    }
    return;
  }
  const q = e.target.closest('[data-quick]');
  if (q && byId[q.dataset.quick]) { e.preventDefault(); openProduct(q.dataset.quick, q); }
});

/* =========================================================
   CATÁLOGO: filtros, ordenação, busca e paginação
   ========================================================= */
const catalog = $('#produtos');
const state = { cat: PAGE_CAT || 'todos', q: '', sort: 'relevancia', disp: false, marca: '', page: 1 };

function matches(p, q) {
  const terms = normText(q).split(/\s+/).filter(Boolean);
  return terms.every((t) => p.busca.includes(t));
}
function relevance(a, b) { return (b.destaque - a.destaque) || (CATS[a.cat].ordem - CATS[b.cat].ordem) || (a.ordem - b.ordem); }
const priceOf = (p) => p.precoMin || p.preco;

function scope() {
  return PRODUTOS.filter((p) => (state.q ? matches(p, state.q) : true) && (PAGE_CAT ? p.cat === PAGE_CAT : true));
}
function filtered(base) {
  let list = base.filter((p) => (state.cat === 'todos' || PAGE_CAT || p.cat === state.cat) && (!state.disp || p.disponivel === true) && (!state.marca || p.marca === state.marca));
  const s = state.sort;
  if (s === 'menor' || s === 'maior') {
    const d = s === 'menor' ? 1 : -1;
    list = list.slice().sort((a, b) => {
      const pa = priceOf(a), pb = priceOf(b);
      if (!pa && !pb) return relevance(a, b);
      if (!pa) return 1;
      if (!pb) return -1;
      return (pa - pb) * d || relevance(a, b);
    });
  } else if (s === 'az') list = list.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  else list = list.slice().sort(relevance);
  return list;
}

function renderToolbar(base) {
  const tb = $('#toolbar');
  const parts = [];
  if (!PAGE_CAT) {
    const present = DADOS.categorias.filter((c) => base.some((p) => p.cat === c.id));
    if (present.length > 1) {
      parts.push('<div class="chips" role="group" aria-label="Filtrar por categoria">' +
        [{ id: 'todos', nome: 'Todos', n: base.length }, ...present.map((c) => ({ id: c.id, nome: c.nome, n: base.filter((p) => p.cat === c.id).length }))]
          .map((c) => `<button type="button" class="chip" data-chip="${c.id}" aria-pressed="${state.cat === c.id}">${esc(c.nome)}<span class="chip-n">${c.n}</span></button>`).join('') +
        '</div>');
    }
  }
  const marcas = [...new Set(base.map((p) => p.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const priced = base.filter((p) => priceOf(p)).length;
  const right = [];
  if (marcas.length > 1) {
    right.push(`<label class="select"><span class="sr-only">Marca</span><select data-f="marca"><option value="">Todas as marcas</option>${marcas.map((m) => `<option${state.marca === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>${icon('down')}</label>`);
  }
  if (base.some((p) => p.disponivel !== null)) {
    right.push(`<label class="toggle"><input type="checkbox" data-f="disp"${state.disp ? ' checked' : ''}>Disponíveis</label>`);
  }
  if (base.length > 1) {
    const opts = [['relevancia', 'Relevância'], ...(priced > 1 ? [['menor', 'Menor preço'], ['maior', 'Maior preço']] : []), ['az', 'Nome A–Z']];
    if (!opts.some(([v]) => v === state.sort)) state.sort = 'relevancia';
    right.push(`<label class="select"><span class="sr-only">Ordenar por</span><select data-f="sort">${opts.map(([v, l]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${l}</option>`).join('')}</select>${icon('down')}</label>`);
  }
  if (right.length) parts.push(`<div class="tool-right">${right.join('')}</div>`);
  tb.innerHTML = parts.join('');
  tb.hidden = !parts.length;
}

function renderCatalog() {
  if (!catalog) return;
  const body = $('#catalogBody'), more = $('#moreBtn'), countEl = $('#resultCount');
  const base = scope();
  renderToolbar(base);
  const list = filtered(base);
  const title = $('#catalogTitle');
  if (state.q) title.textContent = `Resultados para “${state.q}”`;
  else title.textContent = PAGE_CAT ? CATS[PAGE_CAT].nome : 'Produtos';
  if (state.q) title.classList.remove('sr-only'); else if (PAGE_CAT) title.classList.add('sr-only');

  let html = state.q ? `<p class="search-note">Busca: <b>${esc(state.q)}</b> <button type="button" data-clear-q>Limpar busca</button></p>` : '';
  if (!PRODUTOS.length && !state.q) {
    html = emBreveHTML(PAGE_CAT ? CATS[PAGE_CAT] : null, WA);
  } else if (!list.length) {
    const catHits = state.q ? DADOS.categorias.filter((c) => normText(c.nome + ' ' + c.descricao).includes(normText(state.q).split(/\s+/)[0] || '#')) : [];
    const pageCat = PAGE_CAT ? CATS[PAGE_CAT] : null;
    if (!state.q && pageCat) html = emBreveHTML(pageCat, WA);
    else {
      html += '<div class="soon">' +
        `<p class="mono soon-tag">${state.q ? 'Busca' : 'Filtros'}</p>` +
        `<h2 class="soon-title">${state.q ? `Nenhum produto encontrado para “${esc(state.q)}”.` : 'Nenhum produto com esses filtros.'}</h2>` +
        `<p class="soon-text">${PRODUTOS.length ? 'Tente outra palavra ou pergunte pelo WhatsApp: nem tudo que tem na loja está no site.' : 'Estamos preparando nosso catálogo. Consulte a disponibilidade pelo WhatsApp.'}</p>` +
        (catHits.length ? `<div class="soon-cats">${catHits.map((c) => `<a class="chip" href="/${c.id}/">${esc(c.nome)}</a>`).join('')}</div>` : '') +
        `<a class="btn btn-line" target="_blank" rel="noopener" href="${waUrl(WA, state.q ? `Olá! Procurei "${state.q}" no site da Júnior Tech. Vocês têm disponível?` : msgCategoria(pageCat))}">${icon('wa')}<span>Consultar disponibilidade</span></a>` +
        '</div>';
    }
  } else {
    const shown = list.slice(0, state.page * DADOS.porPagina);
    html += `<div class="grid">${shown.map((p) => productCard(p, CATS)).join('')}</div>`;
  }
  body.innerHTML = html;
  more.hidden = list.length <= state.page * DADOS.porPagina;
  countEl.textContent = list.length ? `${list.length} ${list.length === 1 ? 'produto' : 'produtos'}` : '';
}

if (catalog) {
  $('#toolbar').addEventListener('click', (e) => {
    const c = e.target.closest('[data-chip]');
    if (!c) return;
    state.cat = c.dataset.chip; state.page = 1; renderCatalog();
    const nb = $(`[data-chip="${state.cat}"]`); if (nb) nb.focus();
  });
  $('#toolbar').addEventListener('change', (e) => {
    const f = e.target.dataset.f;
    if (f === 'sort') state.sort = e.target.value;
    if (f === 'marca') state.marca = e.target.value;
    if (f === 'disp') state.disp = e.target.checked;
    state.page = 1; renderCatalog();
    const el = $(`[data-f="${f}"]`); if (el) el.focus();
  });
  $('#moreBtn').addEventListener('click', () => {
    const before = $$('.pc', catalog).length;
    state.page++; renderCatalog();
    const next = $$('.pc', catalog)[before]; if (next) $('a[data-quick]:not([tabindex])', next).focus();
  });
  catalog.addEventListener('click', (e) => { if (e.target.closest('[data-clear-q]')) setQuery(''); });
}

/* =========================================================
   BUSCA com sugestões do catálogo real
   ========================================================= */
function setQuery(q, scroll) {
  q = q.trim();
  if (!catalog || PAGE !== 'inicio') { location.href = '/?q=' + encodeURIComponent(q) + '#produtos'; return; }
  state.q = q; state.page = 1; state.cat = 'todos';
  const u = new URL(location.href);
  if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
  history.replaceState(null, '', u.pathname + u.search + (q ? '#produtos' : ''));
  $$('#q, #q2').forEach((i) => { i.value = q; });
  renderCatalog();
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

function bindSearch(form, input, list, { sheet = false } = {}) {
  let active = -1, opts = [];
  const close = () => { if (!sheet) list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; };
  const go = (href) => { close(); if (open) closePanel(true); location.href = href; };
  function render() {
    const q = input.value.trim();
    const nq = normText(q);
    let html = '';
    if (!q) {
      html = `<p class="mono sugg-group">Categorias</p>` + DADOS.categorias.map((c, i) =>
        `<a class="sugg-opt" role="option" id="${list.id}-${i}" href="/${c.id}/">${c.banner ? `<span class="sugg-thumb"><img src="/assets/img/b/cat-${c.id}-t-360.webp" alt="" width="40" height="50" loading="lazy"></span>` : '<span class="sugg-thumb sugg-thumb-type">+</span>'}<span>${esc(c.nome)}</span></a>`).join('');
    } else {
      const cats = DADOS.categorias.filter((c) => normText(c.nome + ' ' + c.descricao).includes(nq.split(/\s+/)[0]));
      const prods = PRODUTOS.filter((p) => matches(p, q)).sort(relevance).slice(0, 6);
      let i = 0;
      if (prods.length) {
        html += '<p class="mono sugg-group">Produtos</p>' + prods.map((p) =>
          `<a class="sugg-opt" role="option" id="${list.id}-${i++}" href="/${p.cat}/?produto=${encodeURIComponent(p.id)}" data-quick="${esc(p.id)}">` +
          `<span class="sugg-thumb">${p.fotos[0] ? `<img src="/assets/img/p/${esc(p.fotos[0])}-360.webp" alt="" width="40" height="40" loading="lazy">` : ''}</span>` +
          `<span>${hilite(p.nome, q)}<small>${esc(CATS[p.cat].nome)}${priceOf(p) ? ' · ' + money(priceOf(p)) : ''}</small></span></a>`).join('');
      }
      if (cats.length) {
        html += '<p class="mono sugg-group">Categorias</p>' + cats.map((c) =>
          `<a class="sugg-opt" role="option" id="${list.id}-${i++}" href="/${c.id}/">${c.banner ? `<span class="sugg-thumb"><img src="/assets/img/b/cat-${c.id}-t-360.webp" alt="" width="40" height="50" loading="lazy"></span>` : '<span class="sugg-thumb sugg-thumb-type">+</span>'}<span>${hilite(c.nome, q)}</span></a>`).join('');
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
    else if (e.key === 'Enter' && active > -1 && opts[active].tagName === 'A') {
      e.preventDefault();
      const o = opts[active];
      if (o.dataset.quick) { close(); if (open) closePanel(true); openProduct(o.dataset.quick, input); } else go(o.href);
    }
  });
  list.addEventListener('mousedown', (e) => { if (e.target.closest('[role=option]')) e.preventDefault(); });
  list.addEventListener('click', (e) => {
    const o = e.target.closest('a[role=option]');
    if (o && !o.dataset.quick && o.target !== '_blank') { e.preventDefault(); go(o.href); }
    else if (o && o.dataset.quick) { close(); if (open) closePanel(true); }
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
    // pré-carrega só a próxima arte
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
  // as demais artes carregam depois da página pronta, sem disputar banda
  const later = () => hydrate(slides[1]);
  if (document.readyState === 'complete') setTimeout(later, 1200); else addEventListener('load', () => setTimeout(later, 1200));
  if (autoOn) restart();
}

/* =========================================================
   ORÇAMENTO DA ASSISTÊNCIA
   ========================================================= */
const svcForm = $('#svcForm');
if (svcForm) {
  const AP = DADOS.loja.assistencia.aparelhos;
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
    const modelo = String(f.get('modelo') || '').trim(), servico = String(f.get('servico') || '').trim(), problema = String(f.get('problema') || '').trim();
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
   ENTRADA SUAVE (somente abaixo da dobra; conteúdo nunca fica oculto sem JS)
   ========================================================= */
if (!LITE && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.cats .sec-head, .ct-grid, .catalog .sec-head, #catalogBody, .svc-card, .store-media, .store-info, .ftr-card').forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('rv'); io.observe(el); }
  });
}

/* ---------- início ---------- */
loadCart();
renderBadges();
const params = new URLSearchParams(location.search);
if (params.get('q') && PAGE === 'inicio') setQuery(params.get('q'), false);
else if (catalog && PRODUTOS.length) renderCatalog();
if (params.get('produto') && byId[params.get('produto')]) openProduct(params.get('produto'));
onScroll();
