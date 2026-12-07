/* performance.js — escolhe e mantém o modo de experiência: full | reduced | static
   - Começa por preferências (manual > prefers-reduced-motion > save-data) e sinais do aparelho.
   - Depois mede a estabilidade real dos frames e só REBAIXA (nunca sobe sozinho) para evitar alternância.
   - Opção manual persistida em localStorage (quando disponível). */
(function () {
  'use strict';
  var HV = window.HV = window.HV || {};
  var root = document.documentElement;
  var MODES = ['full', 'reduced', 'static'];
  var KEY = 'hv-concept-fx';
  var listeners = [];

  function store(get, val) {
    try { if (get) return localStorage.getItem(KEY); localStorage.setItem(KEY, val); } catch (e) { return null; }
  }
  function qsMode() {
    var m = /[?&#]fx=(full|reduced|static)/.exec(location.search + location.hash);
    return m ? m[1] : null;
  }

  var mqReduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  var nav = navigator;
  var cores = nav.hardwareConcurrency || 4;
  var mem = nav.deviceMemory || 4;
  var saveData = nav.connection && nav.connection.saveData;
  var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;

  function initialMode() {
    var q = qsMode(); if (q) return { mode: q, manual: true };
    var saved = store(true); if (MODES.indexOf(saved) > -1) return { mode: saved, manual: true };
    if (mqReduce && mqReduce.matches) return { mode: 'static', manual: false };
    if (saveData) return { mode: 'static', manual: false };
    if (cores <= 2 || mem <= 2) return { mode: 'reduced', manual: false };
    if (coarse && (cores <= 4 || mem <= 3)) return { mode: 'reduced', manual: false };
    return { mode: 'full', manual: false };
  }

  var start = initialMode();
  HV.mode = start.mode;
  HV.manual = start.manual;
  HV.gsapOK = function () { return !!(window.gsap && window.ScrollTrigger); };
  HV.motion = function () { return HV.mode !== 'static' && HV.gsapOK(); };

  function apply() {
    var m = HV.mode;
    if (!HV.gsapOK()) m = 'static';          // bibliotecas falharam → conteúdo estático e funcional
    root.setAttribute('data-fx', m);
    root.classList.toggle('fx-on', m !== 'static');
    root.classList.toggle('fx-reduced', m === 'reduced');
    var label = { full: 'completo', reduced: 'reduzido', static: 'estático' }[m];
    document.querySelectorAll('[data-fx-toggle]').forEach(function (b) {
      b.setAttribute('title', 'Efeitos: ' + label);
      var t = b.querySelector('.fxbtn__txt'); if (t) t.textContent = 'Efeitos: ' + label;
    });
  }

  HV.setMode = function (m, manual) {
    if (MODES.indexOf(m) < 0 || m === HV.mode) return;
    var prev = HV.mode;
    HV.mode = m;
    if (manual) { HV.manual = true; store(false, m); }
    apply();
    listeners.forEach(function (fn) { fn(m, prev); });
  };
  HV.onMode = function (fn) { listeners.push(fn); };
  HV.cycleMode = function () {
    var i = MODES.indexOf(HV.mode);
    HV.setMode(MODES[(i + 1) % MODES.length], true);
  };
  HV.applyMode = apply;

  if (mqReduce && mqReduce.addEventListener) {
    mqReduce.addEventListener('change', function (e) { if (e.matches && !HV.manual) HV.setMode('static'); });
  }

  /* ---------- Monitor de frames ----------
     Mede só enquanto há movimento relevante (HV.busy() verdadeiro) e com a aba visível.
     Janelas de 2s; duas janelas ruins seguidas rebaixam um nível. */
  var samples = [], last = 0, bad = 0, winStart = 0, rafId = 0, warm = performance.now() + 2200;
  HV.busy = function () { return false; }; // main.js substitui
  function tick(t) {
    rafId = requestAnimationFrame(tick);
    if (document.hidden || HV.manual || HV.mode === 'static') { last = 0; return; }
    if (!last) { last = t; winStart = t; return; }
    var dt = t - last; last = t;
    if (t < warm || !HV.busy() || dt > 250) { winStart = t; samples.length = 0; return; }
    samples.push(dt);
    if (t - winStart >= 2000) {
      samples.sort(function (a, b) { return a - b; });
      var med = samples[Math.floor(samples.length / 2)];
      var p90 = samples[Math.floor(samples.length * 0.9)];
      var fps = 1000 / med;
      var limit = HV.mode === 'full' ? 44 : 30;
      if (fps < limit || p90 > 50) bad++; else bad = Math.max(0, bad - 1);
      samples.length = 0; winStart = t;
      if (bad >= 2) {
        bad = 0; warm = t + 3000;
        HV.setMode(HV.mode === 'full' ? 'reduced' : 'static');
        HV.autoDowngraded = true;
      }
    }
  }
  HV.startMonitor = function () { if (!rafId) rafId = requestAnimationFrame(tick); };

  apply();
})();
