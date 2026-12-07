/* hero.js — "rig" do produto + cursor complementar.
   Cada produto tem camadas aninhadas, cada uma com UMA responsabilidade:
     .prod         → scroll / voo entre seções (GSAP ScrollTrigger)
     .prod__float  → flutuação contínua (rAF próprio, abaixo)
     .prod__tilt   → resposta ao cursor/toque + hover (rAF próprio, interpolado)
     .prod__swap   → impulso da troca de cor (timeline GSAP em color-selector.js)
     .prod__shadow → sombra, acompanha altura da flutuação e do impulso
   Hero e configurador compartilham o mesmo estado: no ponto de troca entre eles o produto não "pula". */
(function () {
  'use strict';
  var HV = window.HV = window.HV || {};

  var SETTINGS = {
    full:    { floatY: 14, floatR: 1.6, tilt: 9, hoverTilt: 14, shift: 16, hoverScale: 1.05, lerp: 0.075 },
    reduced: { floatY: 6,  floatR: 0,   tilt: 4, hoverTilt: 6,  shift: 6,  hoverScale: 1.025, lerp: 0.1 }
  };

  var pointer = { x: 0, y: 0, nx: 0, ny: 0, moved: 0, has: false };
  var rig = {
    products: [], cfg: SETTINGS.full, on: false,
    cur: { rx: 0, ry: 0, tx: 0, ty: 0, s: 1 }, hover: 0, hoverCur: 0,
    touch: null, visible: new Set()
  };
  HV.pointer = pointer;
  HV.rig = rig;

  function onMove(e) {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.has = true;
    pointer.nx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ny = (e.clientY / innerHeight) * 2 - 1;
    pointer.moved = performance.now();
    if (rig.touch && e.pointerId === rig.touch.id) {
      var r = rig.touch.el.getBoundingClientRect();
      pointer.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    }
  }
  addEventListener('pointermove', onMove, { passive: true });

  function setup(prodEl) {
    var p = {
      el: prodEl,
      float: prodEl.querySelector('.prod__float'),
      tilt: prodEl.querySelector('.prod__tilt'),
      swap: prodEl.querySelector('.prod__swap'),
      shadow: prodEl.querySelector('.prod__shadow'),
      hovering: false
    };
    prodEl.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') p.hovering = true; });
    prodEl.addEventListener('pointerleave', function () { p.hovering = false; });
    // Toque: arrastar o dedo sobre o produto inclina; ao soltar ele volta ao equilíbrio
    prodEl.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      rig.touch = { id: e.pointerId, el: prodEl }; p.hovering = true; onMove(e);
    });
    var end = function (e) { if (rig.touch && rig.touch.id === e.pointerId) { rig.touch = null; p.hovering = false; pointer.nx = pointer.ny = 0; } };
    addEventListener('pointerup', end, { passive: true });
    addEventListener('pointercancel', end, { passive: true });
    rig.products.push(p);
    return p;
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) rig.visible.add(en.target); else rig.visible.delete(en.target); });
  }, { rootMargin: '10% 0px' }) : null;

  HV.initRig = function () {
    document.querySelectorAll('[data-prod]').forEach(function (el) { setup(el); if (io) io.observe(el); else rig.visible.add(el); });
  };

  HV.startRig = function (mode) {
    rig.cfg = SETTINGS[mode] || SETTINGS.reduced;
    rig.on = true;
  };
  HV.stopRig = function () {
    rig.on = false;
    rig.products.forEach(function (p) {
      p.float.style.transform = ''; p.tilt.style.transform = ''; p.shadow.style.transform = ''; p.shadow.style.opacity = '';
    });
    rig.cur = { rx: 0, ry: 0, tx: 0, ty: 0, s: 1 }; rig.hoverCur = 0;
  };
  HV.rigActive = function () { return rig.on && rig.visible.size > 0; };

  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var getY = function (el) { return window.gsap ? (gsap.getProperty(el, 'y') || 0) : 0; };

  /* chamado a cada frame pelo loop central de main.js */
  HV.rigFrame = function (t, dtScale) {
    if (!rig.on || rig.visible.size === 0) return false;
    var c = rig.cfg, cur = rig.cur;
    var anyHover = rig.products.some(function (p) { return p.hovering; });
    var k = 1 - Math.pow(1 - c.lerp, dtScale);
    rig.hoverCur = lerp(rig.hoverCur, anyHover ? 1 : 0, k);
    var h = rig.hoverCur;
    var idle = !pointer.has || (performance.now() - pointer.moved > 6000 && !rig.touch);
    var nx = idle ? 0 : pointer.nx, ny = idle ? 0 : pointer.ny;
    var maxT = lerp(c.tilt, c.hoverTilt, h);
    cur.ry = lerp(cur.ry, nx * maxT, k);
    cur.rx = lerp(cur.rx, -ny * maxT * 0.75, k);
    cur.tx = lerp(cur.tx, nx * c.shift, k);
    cur.ty = lerp(cur.ty, ny * c.shift * 0.6, k);
    cur.s = lerp(cur.s, 1 + (c.hoverScale - 1) * h, k);

    var fy = Math.sin(t * 0.0011) * c.floatY + Math.sin(t * 0.00037) * c.floatY * 0.35;
    var fr = Math.sin(t * 0.0007 + 1.2) * c.floatR;
    var floatT = 'translate3d(0,' + fy.toFixed(2) + 'px,0) rotate(' + fr.toFixed(3) + 'deg)';
    var tiltT = 'translate3d(' + cur.tx.toFixed(2) + 'px,' + cur.ty.toFixed(2) + 'px,0) rotateX(' + cur.rx.toFixed(3) + 'deg) rotateY(' + cur.ry.toFixed(3) + 'deg) scale(' + cur.s.toFixed(4) + ')';

    for (var i = 0; i < rig.products.length; i++) {
      var p = rig.products[i];
      if (!rig.visible.has(p.el)) continue;
      p.float.style.transform = floatT;
      p.tilt.style.transform = tiltT;
      // altura total = flutuação + impulso da troca de cor (y negativo = mais alto)
      var lift = -(fy + getY(p.swap)) + (cur.s - 1) * 120 - cur.ty * 0.4;
      var ss = Math.max(0.55, 1 - lift / 160);
      p.shadow.style.transform = 'translate3d(' + (cur.tx * 0.5 + cur.ry * 0.8).toFixed(2) + 'px,0,0) scale(' + ss.toFixed(3) + ',' + (ss * 0.95).toFixed(3) + ')';
      p.shadow.style.opacity = Math.max(0.35, Math.min(1, ss * 1.05)).toFixed(3);
    }
    return true;
  };

  /* ---------- Cursor complementar (não esconde o cursor nativo) ---------- */
  var cursor = { el: null, on: false, x: -100, y: -100, state: '' };
  HV.initCursor = function () { cursor.el = document.querySelector('.cursor'); };
  HV.cursorEnable = function (yes) {
    var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    cursor.on = !!(yes && fine && cursor.el);
    document.documentElement.classList.toggle('has-cursor', cursor.on);
  };
  document.addEventListener('pointerover', function (e) {
    if (!cursor.on) return;
    var t = e.target.closest && e.target.closest('[data-cursor]');
    var s = t ? (t.getAttribute('data-cursor') || 'link') : '';
    if (s !== cursor.state) {
      cursor.el.classList.remove('is-' + cursor.state);
      if (s) cursor.el.classList.add('is-' + s);
      cursor.state = s;
    }
  });
  document.addEventListener('pointerleave', function () { if (cursor.el) cursor.el.classList.add('is-hidden'); });
  document.addEventListener('pointerenter', function () { if (cursor.el) cursor.el.classList.remove('is-hidden'); });
  HV.cursorFrame = function (dtScale) {
    if (!cursor.on || !pointer.has) return false;
    var k = 1 - Math.pow(1 - 0.24, dtScale);
    var dx = pointer.x - cursor.x, dy = pointer.y - cursor.y;
    if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) return false;
    cursor.x += dx * k; cursor.y += dy * k;
    cursor.el.style.transform = 'translate3d(' + cursor.x.toFixed(1) + 'px,' + cursor.y.toFixed(1) + 'px,0)';
    return true;
  };
})();
