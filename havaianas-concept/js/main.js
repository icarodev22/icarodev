/* main.js — orquestra o site: modo de experiência, loop central, header, menu,
   carrosséis, âncoras e reconstrução quando o modo muda. */
(function () {
  'use strict';
  var HV = window.HV;
  var root = document.documentElement;
  var q = function (s) { return document.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  var smooth = function () { return HV.mode === 'static' || reduceMQ.matches ? 'auto' : 'smooth'; };

  /* ---------------- Loop central (um único rAF, suspenso quando nada se move) ---------------- */
  var raf = 0, lastT = 0, lastScroll = 0;
  function frame(t) {
    raf = 0;
    var dt = lastT ? Math.min(4, (t - lastT) / 16.667) : 1; lastT = t;
    var a = HV.rigFrame(t, dt);
    var b = HV.cursorFrame(dt);
    if ((a || b) && !document.hidden) raf = requestAnimationFrame(frame); else lastT = 0;
  }
  function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  HV.wake = wake;
  addEventListener('pointermove', wake, { passive: true });
  addEventListener('scroll', function () { lastScroll = performance.now(); wake(); onScrollUI(); }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('is-paused', document.hidden);
    if (window.gsap) { if (document.hidden) gsap.ticker.sleep(); else gsap.ticker.wake(); }
    if (!document.hidden) wake();
  });
  // o monitor de FPS só conta frames quando há movimento de verdade
  HV.busy = function () {
    var now = performance.now();
    return now - lastScroll < 400 || (HV.rigActive() && now - HV.pointer.moved < 600) || HV.colorBusy();
  };

  /* ---------------- Montagem por modo ---------------- */
  var built = null;
  function build() {
    var mode = HV.motion() ? HV.mode : 'static';
    if (built === mode) return;
    teardown();
    built = mode;
    if (mode === 'static') { HV.cursorEnable(false); return; }
    HV.startRig(mode);
    HV.cursorEnable(mode === 'full');
    HV.buildScroll(mode);
    wake();
  }
  function teardown() {
    if (built && built !== 'static') { HV.teardownScroll(); }
    HV.stopRig();
    HV.cursorEnable(false);
    built = null;
  }
  HV.onMode(function () {
    var y = scrollY;
    build();
    requestAnimationFrame(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); scrollTo(0, Math.min(y, document.body.scrollHeight)); });
  });

  // reconstrói ao cruzar o breakpoint de celular (composições diferentes)
  var lastWide = innerWidth >= 768, rT;
  addEventListener('resize', function () {
    clearTimeout(rT);
    rT = setTimeout(function () {
      var wide = innerWidth >= 768;
      if (wide !== lastWide && built && built !== 'static') { lastWide = wide; var m = built; teardown(); built = null; build(); void m; }
      lastWide = wide;
      updateCols(); updateBrasilBar();
    }, 220);
  });

  /* ---------------- Header: fundo + contraste por seção ---------------- */
  var hdr = q('.hdr');
  var toneEls = ['.hero', '.config', '.brasil', '.cols', '.det', '.hist', '.end'].map(q);
  var uiTick = false;
  function onScrollUI() {
    if (uiTick) return; uiTick = true;
    requestAnimationFrame(function () {
      uiTick = false;
      hdr.classList.toggle('is-solid', scrollY > 30);
      var y = 34, tone = 'light';
      var journey = q('.journey').getBoundingClientRect();
      if (built && built !== 'static' && journey.top <= y && journey.bottom > y) tone = HV.journeyState.tone;
      else {
        for (var i = 0; i < toneEls.length; i++) {
          var r = toneEls[i].getBoundingClientRect();
          if (r.top <= y && r.bottom > y) { tone = toneEls[i].getAttribute('data-tone'); break; }
        }
      }
      if (hdr.getAttribute('data-tone') !== tone) hdr.setAttribute('data-tone', tone);
      updateBrasilBar();
    });
  }
  HV.onColor = function () { onScrollUI(); };

  /* ---------------- Menu móvel ---------------- */
  var menuBtn = q('.hdr__menu'), menu = q('#menu');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
    hdr.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) menu.querySelector('a').focus();
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------------- Âncoras (o configurador vive dentro do palco fixo) ---------------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var target = q(id);
    if (!target) return;
    e.preventDefault();
    var top;
    if (id === '#cores' && built && built !== 'static' && HV.journeyTl) {
      var st = HV.journeyTl.scrollTrigger;
      top = st.start + (st.end - st.start) * 0.8;
    } else if (id === '#inicio') top = 0;
    else top = target.getBoundingClientRect().top + scrollY - (id === '#cores' ? 0 : 0);
    scrollTo({ top: top, behavior: smooth() });
    if (history.replaceState) history.replaceState(null, '', id);
    var focusEl = id === '#cores' ? q('.sw.is-active') : target;
    setTimeout(function () { if (focusEl) { if (!focusEl.hasAttribute('tabindex') && focusEl.tagName !== 'BUTTON') focusEl.setAttribute('tabindex', '-1'); focusEl.focus({ preventScroll: true }); } }, smooth() === 'smooth' ? 900 : 30);
  });

  /* ---------------- Carrossel nativo (scroll-snap + setas + arraste + teclado) ---------------- */
  function carousel(vp, slides, opts) {
    var idx = 0;
    var pad = function () { return parseFloat(getComputedStyle(vp).paddingLeft) || 0; };
    function current() {
      var x = vp.scrollLeft, best = 0, bd = Infinity;
      slides.forEach(function (s, i) { var d = Math.abs(s.offsetLeft - pad() - x); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    function go(i, behavior) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      vp.scrollTo({ left: slides[i].offsetLeft - pad(), behavior: behavior || smooth() });
    }
    function update() {
      var i = current();
      if (i !== idx || opts.force) { idx = i; opts.onChange(i); }
    }
    var t;
    vp.addEventListener('scroll', function () { cancelAnimationFrame(t); t = requestAnimationFrame(update); }, { passive: true });
    vp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
    });
    // arraste com mouse (no toque o scroll nativo já resolve)
    var drag = null;
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || vp.closest('.is-hscroll')) return;
      drag = { x: e.clientX, left: vp.scrollLeft, moved: false, id: e.pointerId };
    });
    addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; vp.classList.add('is-dragging'); try { vp.setPointerCapture(drag.id); } catch (er) {} }
      if (drag.moved) vp.scrollLeft = drag.left - dx;
    }, { passive: true });
    addEventListener('pointerup', function (e) {
      if (!drag) return;
      var moved = drag.moved, dx = e.clientX - drag.x;
      drag = null;
      if (!moved) return;
      vp.classList.remove('is-dragging');
      var i = current();
      if (Math.abs(dx) > 60) i = Math.max(0, Math.min(slides.length - 1, dx < 0 ? Math.max(i, idx + 1) : Math.min(i, idx - 1)));
      go(i);
      var block = function (ev) { ev.preventDefault(); ev.stopPropagation(); vp.removeEventListener('click', block, true); };
      vp.addEventListener('click', block, true);
      setTimeout(function () { vp.removeEventListener('click', block, true); }, 50);
    });
    return { go: go, current: current, update: update };
  }

  // Coleções
  var colSlides = qa('.col'), colIdx = q('[data-cols-index]'), colTabs = qa('.cols__dots button');
  var colPrev = q('[data-cols="-1"]'), colNext = q('[data-cols="1"]');
  var colC = carousel(q('.cols__viewport'), colSlides, {
    onChange: function (i) {
      colSlides.forEach(function (s, n) { s.classList.toggle('is-active', n === i); s.setAttribute('aria-hidden', n === i ? 'false' : 'true'); });
      colIdx.textContent = '0' + (i + 1);
      colTabs.forEach(function (b, n) { b.setAttribute('aria-selected', n === i ? 'true' : 'false'); b.tabIndex = n === i ? 0 : -1; });
      colPrev.disabled = i === 0; colNext.disabled = i === colSlides.length - 1;
    }
  });
  colPrev.addEventListener('click', function () { colC.go(colC.current() - 1); });
  colNext.addEventListener('click', function () { colC.go(colC.current() + 1); });
  colTabs.forEach(function (b, i) {
    b.addEventListener('click', function () { colC.go(i); });
    b.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null || n < 0 || n >= colTabs.length) return;
      e.preventDefault(); colTabs[n].focus(); colC.go(n);
    });
  });
  function updateCols() { colC.update(); }
  colPrev.disabled = true;
  colSlides.forEach(function (s, n) { s.setAttribute('aria-hidden', n === 0 ? 'false' : 'true'); });

  // Brasilidades (modo nativo; no modo trilho o ScrollTrigger assume)
  var bvp = q('.brasil__viewport'), bScenes = qa('.scene'), bBar = q('.brasil__progress i');
  var bC = carousel(bvp, bScenes, { onChange: function () {} });
  qa('[data-scroll]').forEach(function (b) { b.addEventListener('click', function () { bC.go(bC.current() + parseInt(b.getAttribute('data-scroll'), 10)); }); });
  function updateBrasilBar() {
    if (q('.brasil.is-hscroll')) return;
    var max = bvp.scrollWidth - bvp.clientWidth;
    var p = max > 0 ? bvp.scrollLeft / max : 0;
    bBar.style.transform = 'scaleX(' + (0.16 + p * 0.84).toFixed(3) + ')';
  }
  bvp.addEventListener('scroll', updateBrasilBar, { passive: true });

  /* ---------------- Botões de efeitos ---------------- */
  qa('[data-fx-toggle]').forEach(function (b) { b.addEventListener('click', function () { HV.cycleMode(); }); });

  /* ---------------- Início ---------------- */
  HV.initColors();
  HV.initRig();
  HV.initCursor();
  HV.applyMode();
  build();
  onScrollUI();
  HV.startMonitor();
  // reavalia medidas quando fontes e imagens terminam de carregar
  var refresh = function () { if (window.ScrollTrigger && built && built !== 'static') ScrollTrigger.refresh(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
})();
