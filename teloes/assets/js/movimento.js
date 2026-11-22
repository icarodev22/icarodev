/*
 * SISTEMA DE MOVIMENTO — T&C
 * Sem bibliotecas: IntersectionObserver + transições CSS + Web Animations.
 * (GSAP não foi usado: os efeitos são de revelação e deslocamento simples,
 *  que o navegador executa nativamente em transform/opacity/clip-path.)
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var M = window.TCM = {};

  M.reduz = html.classList.contains('rm');
  M.leve = html.classList.contains('lite');
  M.toque = matchMedia('(hover: none), (pointer: coarse)').matches;
  M.$ = function (s, c) { return (c || document).querySelector(s); };
  M.$$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  M.el = function (tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (k === 'style') e.style.cssText = attrs[k];
      else e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  };

  /* ---------- revelação na rolagem ---------- */
  var io = null;
  if ('IntersectionObserver' in window && !M.reduz) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  }
  M.observar = function (n) {
    if (n.classList.contains('is-in')) return;
    if (io) io.observe(n); else n.classList.add('is-in');
  };
  M.revelar = function (root, filtro) {
    M.$$('[data-reveal]', root || document).filter(filtro || Boolean).forEach(M.observar);
  };

  /* ---------- parallax suave (só elementos visíveis) ---------- */
  var plx = [], vis = new Set(), ticking = false;
  var pio = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? vis.add(e.target) : vis.delete(e.target); });
    pedir();
  }, { rootMargin: '10% 0px' }) : null;
  M.parallax = function (node, f) {
    if (M.reduz || M.leve || M.toque || !pio) return;
    node.__f = f; plx.push(node); pio.observe(node);
  };
  function pedir() { if (!ticking) { ticking = true; requestAnimationFrame(quadro); } }
  function quadro() {
    ticking = false;
    var vh = innerHeight;
    vis.forEach(function (n) {
      var r = n.getBoundingClientRect();
      var d = (r.top + r.height / 2 - vh / 2) / vh;
      n.style.transform = 'translate3d(0,' + (d * n.__f * 100).toFixed(2) + 'px,0)';
    });
  }
  addEventListener('scroll', pedir, { passive: true });

  /* ---------- transição entre visualizações (varredura de painel) ---------- */
  var wipe = null, emCurso = false;
  M.transicao = function (troca) {
    wipe = wipe || document.getElementById('wipe');
    if (M.reduz || !wipe || emCurso) { troca(); return; }
    emCurso = true;
    wipe.className = 'wipe is-in';
    setTimeout(function () {
      try { troca(); } finally {
        wipe.className = 'wipe is-out';
        setTimeout(function () { wipe.className = 'wipe'; emCurso = false; }, 360);
      }
    }, 280);
  };

  /* ---------- foco preso em diálogos ---------- */
  M.prenderFoco = function (box, ev) {
    if (ev.key !== 'Tab') return;
    var f = M.$$('a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"]),video[controls]', box)
      .filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
    if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === a) { z.focus(); ev.preventDefault(); }
    else if (!ev.shiftKey && document.activeElement === z) { a.focus(); ev.preventDefault(); }
  };

  M.tempo = function (s) {
    s = Math.max(0, Math.round(s || 0));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  };
  M.nomeEvento = function (slug) {
    var e = (window.TC.eventos || {})[slug];
    return e && e.nome ? e.nome : 'Nome a confirmar';
  };
  M.srcset = function (f) {
    var base = 'assets/producoes/' + f.evento + '/fotos/' + f.arquivo + '-';
    return {
      src: base + f.larguras[Math.min(1, f.larguras.length - 1)] + '.jpg',
      srcset: f.larguras.map(function (w) { return base + w + '.jpg ' + w + 'w'; }).join(', '),
      max: base + f.larguras[f.larguras.length - 1] + '.jpg',
      mini: base + f.larguras[0] + '.jpg'
    };
  };
})();
