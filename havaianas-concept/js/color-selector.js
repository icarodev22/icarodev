/* color-selector.js — configurador de cores.
   Todas as variações usam a MESMA imagem-base (mesma caixa 597×913, mesma máscara),
   então trocar de cor nunca mexe em posição, escala ou enquadramento.
   Animação (paralela, interrompível):
     0–150ms   seleção destacada (CSS)
     0–260ms   inclinação + elevação (.prod__swap)
     80–530ms  a nova cor "lava" o produto por máscara (imagens sobrepostas)
     50–700ms  a atmosfera nova se expande a partir do produto
     260ms–1.1s retorno ao equilíbrio
   Cliques rápidos: cada nova cor entra por cima da anterior, sem acumular timelines. */
(function () {
  'use strict';
  var HV = window.HV = window.HV || {};

  var COLORS = ['yellow', 'green', 'blue', 'pink', 'red'];
  var NAMES = { yellow: 'Amarelo', green: 'Verde', blue: 'Azul', pink: 'Rosa', red: 'Vermelho' };
  var TONE = { yellow: 'dark', green: 'light', blue: 'light', pink: 'dark', red: 'light' };
  var SRC = function (c) { return 'assets/products/product-' + c + '.webp'; };

  var state = { color: 'yellow', z: 10 };
  var config, swatches, nameEl, idxEl, wordEl, atmosWrap, prods;
  HV.colors = { list: COLORS, names: NAMES, state: state, tone: TONE };

  function preload() {
    COLORS.forEach(function (c) {
      var im = new Image(); im.decoding = 'async';
      im.sizes = innerWidth < 768 ? '280px' : '46vw';
      im.srcset = 'assets/products/product-' + c + '-sm.webp 400w, ' + SRC(c) + ' 597w'; im.src = SRC(c);
      if (im.decode) im.decode().catch(function () {});
    });
  }

  function ensureImg(prod, c) {
    var swap = prod.querySelector('.prod__swap');
    var img = swap.querySelector('.prod__img[data-color="' + c + '"]');
    if (img) return img;
    var base = swap.querySelector('.prod__img');
    img = base.cloneNode(false);
    img.className = 'prod__img';
    img.setAttribute('data-color', c);
    img.srcset = 'assets/products/product-' + c + '-sm.webp 400w, ' + SRC(c) + ' 597w';
    img.src = SRC(c);
    img.removeAttribute('fetchpriority');
    swap.appendChild(img);
    return img;
  }

  function setAlt(c) {
    prods.forEach(function (prod) {
      var active = prod.querySelector('.prod__img.is-active');
      prod.querySelectorAll('.prod__img').forEach(function (im) { im.alt = ''; });
      var img = prod.querySelector('.prod__img[data-color="' + c + '"]');
      if (img) img.alt = 'Sandália Havaianas na cor ' + NAMES[c].toLowerCase() + ', com a bandeira do Brasil na tira';
      if (active && active !== img) active.alt = '';
    });
  }

  function swapImages(prod, c, animate) {
    var img = ensureImg(prod, c);
    var all = prod.querySelectorAll('.prod__img');
    if (!animate) {
      all.forEach(function (im) {
        if (window.gsap) gsap.killTweensOf(im);
        im.classList.remove('is-incoming', 'is-under');
        im.classList.toggle('is-active', im === img);
        im.style.removeProperty('--sweep'); im.style.zIndex = '';
      });
      return;
    }
    // congela trocas em andamento exatamente onde estão; a nova cor entra por cima
    all.forEach(function (im) {
      gsap.killTweensOf(im);
      if (im !== img && im.classList.contains('is-active')) { im.classList.remove('is-active'); im.classList.add('is-under'); }
    });
    var from = img.classList.contains('is-incoming') ? (parseFloat(img.style.getPropertyValue('--sweep')) || 0) : 0;
    img.classList.remove('is-active', 'is-under');
    img.style.setProperty('--sweep', from);
    img.style.zIndex = ++state.z;
    img.classList.add('is-incoming');
    gsap.to(img, {
      '--sweep': 100, duration: 0.46, delay: 0.08, ease: 'power2.inOut',
      onComplete: function () {
        all.forEach(function (im) {
          if (im === img) return;
          gsap.killTweensOf(im);
          im.classList.remove('is-active', 'is-incoming', 'is-under');
          im.style.removeProperty('--sweep'); im.style.zIndex = '';
        });
        img.classList.remove('is-incoming');
        img.classList.add('is-active');
        img.style.removeProperty('--sweep'); img.style.zIndex = '';
      }
    });
  }

  function swapAtmos(c, animate) {
    var layer = atmosWrap.querySelector('.atmos--' + c);
    var layers = atmosWrap.querySelectorAll('.atmos');
    if (!animate) {
      layers.forEach(function (l) {
        if (window.gsap) gsap.killTweensOf(l);
        l.classList.remove('is-in'); l.classList.toggle('is-on', l === layer);
        l.style.removeProperty('--r'); l.style.zIndex = '';
      });
      return;
    }
    // origem da onda = centro do produto do configurador
    var pr = document.querySelector('.prod--config').getBoundingClientRect();
    var cr = config.getBoundingClientRect();
    var ox = ((pr.left + pr.width / 2 - cr.left) / cr.width) * 100;
    var oy = ((pr.top + pr.height / 2 - cr.top) / cr.height) * 100;
    layers.forEach(function (l) { gsap.killTweensOf(l); });
    layer.style.setProperty('--ox', ox.toFixed(1) + '%');
    layer.style.setProperty('--oy', oy.toFixed(1) + '%');
    var r0 = layer.classList.contains('is-in') ? (parseFloat(layer.style.getPropertyValue('--r')) || 0) : 0;
    layer.style.setProperty('--r', r0);
    layer.style.zIndex = ++state.z;
    layer.classList.remove('is-on');
    layer.classList.add('is-in');
    var reduced = HV.mode === 'reduced';
    gsap.fromTo(layer, reduced ? { opacity: 0, '--r': 160 } : { opacity: 1, '--r': r0 }, {
      opacity: 1, '--r': 160, duration: reduced ? 0.5 : 0.68, delay: 0.05, ease: reduced ? 'power1.out' : 'power3.inOut',
      onComplete: function () {
        layers.forEach(function (l) {
          if (l === layer) return;
          gsap.killTweensOf(l);
          l.classList.remove('is-on', 'is-in'); l.style.zIndex = ''; l.style.removeProperty('--r'); l.style.opacity = '';
        });
        layer.classList.remove('is-in'); layer.classList.add('is-on');
        layer.style.zIndex = ''; layer.style.removeProperty('--r'); layer.style.opacity = '';
      }
    });
  }

  function kick(animate) {
    if (!animate) return;
    var targets = prods.map(function (p) { return p.querySelector('.prod__swap'); });
    var full = HV.mode === 'full';
    if (state.kickTl) state.kickTl.kill();
    var dir = Math.random() > 0.5 ? 1 : -1;
    state.kickTl = gsap.timeline()
      .to(targets, { rotationY: (full ? 18 : 8) * dir, rotationZ: (full ? -4 : -2) * dir, y: full ? -22 : -10, scale: full ? 1.035 : 1.015, duration: 0.26, ease: 'power2.out', transformPerspective: 1100 })
      .to(targets, { rotationY: 0, rotationZ: 0, y: 0, scale: 1, duration: 0.85, ease: 'back.out(1.5)' });
  }

  function word(c, animate) {
    if (!animate) { wordEl.textContent = NAMES[c]; return; }
    if (state.wordTl) state.wordTl.kill();
    state.wordTl = gsap.timeline()
      .to(wordEl, { xPercent: -6, opacity: 0, duration: 0.18, ease: 'power2.in' })
      .add(function () { wordEl.textContent = NAMES[c]; })
      .fromTo(wordEl, { xPercent: 8, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
  }

  function select(c, opts) {
    opts = opts || {};
    if (COLORS.indexOf(c) < 0) return;
    if (c === state.color && !opts.force) return;
    state.color = c;
    var animate = !opts.instant && HV.motion && HV.motion();
    swatches.forEach(function (s) {
      var on = s.getAttribute('data-color') === c;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-checked', on ? 'true' : 'false');
      s.tabIndex = on ? 0 : -1;
    });
    nameEl.textContent = NAMES[c];
    idxEl.textContent = '0' + (COLORS.indexOf(c) + 1);
    config.setAttribute('data-color', c);
    config.setAttribute('data-tone', TONE[c]);
    prods.forEach(function (p) { swapImages(p, c, animate); });
    setAlt(c);
    swapAtmos(c, animate);
    kick(animate);
    word(c, animate);
    state.busyUntil = performance.now() + 1200;
    if (HV.onColor) HV.onColor(c);
  }
  HV.selectColor = select;

  HV.initColors = function () {
    config = document.querySelector('.config');
    swatches = Array.prototype.slice.call(document.querySelectorAll('.sw'));
    nameEl = document.querySelector('[data-name]');
    idxEl = document.querySelector('[data-index]');
    wordEl = document.querySelector('[data-word]');
    atmosWrap = document.querySelector('.config__atmos');
    prods = Array.prototype.slice.call(document.querySelectorAll('[data-prod]'));

    swatches.forEach(function (s, i) {
      s.addEventListener('click', function () { select(s.getAttribute('data-color')); });
      s.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % swatches.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + swatches.length) % swatches.length;
        else if (k === 'Home') n = 0; else if (k === 'End') n = swatches.length - 1;
        if (n === null) return;
        e.preventDefault();
        swatches[n].focus();
        select(swatches[n].getAttribute('data-color'));
      });
    });

    // pré-carrega as variações logo após o hero (sem disputar banda com ele)
    var go = function () {
      preload();
      prods.forEach(function (p) { COLORS.forEach(function (c) { ensureImg(p, c); }); });
    };
    if (document.readyState === 'complete') setTimeout(go, 150);
    else addEventListener('load', function () { setTimeout(go, 150); });
  };
  HV.colorBusy = function () { return state.busyUntil && performance.now() < state.busyUntil; };
})();
