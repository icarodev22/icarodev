/* scroll-effects.js — todas as animações ligadas ao scroll (GSAP + ScrollTrigger).
   Rolagem nativa sempre preservada: o palco hero→configurador usa CSS sticky,
   as demais fixações usam o pin do ScrollTrigger (sem scroll-jacking).
   Tudo é criado dentro de um gsap.context → HV.teardownScroll() desfaz 100% ao trocar de modo. */
(function () {
  'use strict';
  var HV = window.HV = window.HV || {};
  var ctx = null;
  var addedClasses = [];
  var SWAP_AT = 0.64;   // ponto do scroll em que o produto do hero "vira" o do configurador

  function addClass(el, c) { el.classList.add(c); addedClasses.push([el, c]); }
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  HV.journeyState = { progress: 0, tone: 'light' };

  function journey(full) {
    var journeyEl = q('.journey'), stage = q('.stage');
    var heroProd = q('.prod--hero'), cfgProd = q('.prod--config');
    var config = q('.config');
    var hero = {
      bg: q('.hero__bg'), palm: q('.hero__palm'), sand: q('.hero__sand'), light: q('.hero__light'),
      lines: qa('.hero__title .line > span'), sub: q('.hero__sub'), btn: q('.hero__copy .btn')
    };
    var tide = { sea: q('.tide__sea'), sand: q('.tide__sand'), seaEdge: q('.tide__sea .tide__edge'), sandEdge: q('.tide__sand .tide__edge') };
    var cfg = {
      atmos: q('.config__atmos'), word: q('.config__word'), lines: qa('.config__title .line > span'),
      text: q('.config__text'), sw: qa('.sw'), meta: q('.config__meta'), note: q('.config__note')
    };

    // voo: centro do produto do hero → centro do produto do configurador (medido sem transform)
    var flight = function () {
      var h = { x: heroProd.offsetLeft + heroProd.offsetWidth / 2, y: heroProd.offsetTop + heroProd.offsetHeight / 2, h: heroProd.offsetHeight };
      var c = { x: cfgProd.offsetLeft + cfgProd.offsetWidth / 2, y: cfgProd.offsetTop + cfgProd.offsetHeight / 2, h: cfgProd.offsetHeight };
      return { x: c.x - h.x, y: c.y - h.y, s: c.h / h.h };
    };

    gsap.set([cfg.atmos], { opacity: 0 });
    gsap.set(cfg.lines, { yPercent: 115 });
    gsap.set([cfg.text, cfg.meta, cfg.note].concat(cfg.sw), { opacity: 0, y: 24 });
    gsap.set(cfg.word, { opacity: 0, xPercent: 18 });

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: journeyEl, start: 'top top', end: 'bottom bottom',
        scrub: full ? 0.7 : true, invalidateOnRefresh: true,
        onUpdate: function (self) {
          var p = self.progress;
          HV.journeyState.progress = p;
          var live = p >= SWAP_AT;
          if (live !== HV.journeyState.live) {
            HV.journeyState.live = live;
            cfgProd.classList.toggle('is-live', live);
            heroProd.classList.toggle('is-gone', live);
          }
          config.classList.toggle('is-live', p >= 0.55);
          HV.journeyState.tone = p >= 0.5 ? config.getAttribute('data-tone') : 'light';
        }
      }
    });

    // 0 → 3: textos do hero saem em ondas
    tl.to(hero.lines, { yPercent: -135, duration: 2.2, stagger: 0.25, ease: 'power2.in' }, 0.2)
      .to([hero.sub, hero.btn], { y: -40, opacity: 0, duration: 1.6, stagger: 0.15, ease: 'power2.in' }, 0);

    // profundidade do cenário
    if (full) {
      tl.to(hero.bg, { scale: 1.16, yPercent: -4, duration: 6, ease: 'power1.in' }, 0)
        .to(hero.palm, { xPercent: 22, yPercent: -40, rotation: 8, duration: 4.5, ease: 'power1.in' }, 0)
        .to(hero.sand, { yPercent: -38, scale: 1.12, duration: 5, ease: 'power1.in', transformOrigin: '50% 100%' }, 0)
        .to(hero.light, { opacity: 0.4, duration: 3 }, 0);
    } else {
      tl.to(hero.bg, { scale: 1.06, duration: 6 }, 0);
    }

    // o mar avança, a areia cobre e vira o chão do configurador
    tl.fromTo(tide.sea, { yPercent: 100 }, { yPercent: -6, duration: 3.6, ease: 'power1.inOut' }, 1.4)
      .fromTo(tide.sand, { yPercent: 100 }, { yPercent: -24, duration: 3.6, ease: 'power2.inOut' }, 2.4);
    if (full) {
      tl.fromTo(tide.seaEdge, { xPercent: 0 }, { xPercent: -30, duration: 5 }, 1.4)
        .fromTo(tide.sandEdge, { xPercent: -20 }, { xPercent: 0, duration: 4 }, 2.4);
    }

    // o produto é o elo: atravessa a transição e pousa no configurador
    tl.to(heroProd, {
      x: function () { return flight().x; }, y: function () { return flight().y; },
      scale: function () { return flight().s; },
      duration: 5.2, ease: 'power2.inOut'
    }, 0.6);
    if (full) {
      tl.fromTo(heroProd, { rotation: 0 }, { rotation: -7, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.6);
    }
    tl.to(heroProd.querySelector('.prod__shadow'), { opacity: 0, duration: 1.2 }, 0.4);

    // o configurador se revela sobre a areia
    tl.to(cfg.atmos, { opacity: 1, duration: 1.6, ease: 'power1.inOut' }, 4.6)
      .to(cfg.word, { opacity: 1, xPercent: 0, duration: 2, ease: 'power2.out' }, 5)
      .to(cfg.lines, { yPercent: 0, duration: 1.4, stagger: 0.25, ease: 'power3.out' }, 5.2)
      .to([cfg.text].concat(cfg.sw, [cfg.meta, cfg.note]), { opacity: 1, y: 0, duration: 1.2, stagger: 0.08, ease: 'power2.out' }, 5.6)
      .to({}, { duration: 3.2 }); // respiro: tempo para interagir antes de seguir

    // foco por teclado dentro do configurador antes da hora → leva o scroll até ele
    config.addEventListener('focusin', HV._cfgFocus = function () {
      var st = tl.scrollTrigger;
      if (st && st.progress < SWAP_AT + 0.02) window.scrollTo(0, st.start + (st.end - st.start) * 0.82);
    });
    HV.journeyTl = tl;
  }

  /* Revelações tipográficas genéricas (títulos de seção) */
  function titles() {
    qa('.brasil__title, .cols__title, .det__title, .hist__title').forEach(function (t) {
      gsap.from(t.querySelectorAll('.line > span'), {
        yPercent: 115, duration: 1.1, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: t, start: 'top 85%', toggleActions: 'play none none reverse' }
      });
    });
  }

  /* 03 — trilho horizontal guiado pelo scroll vertical */
  function brasil(full) {
    var sec = q('.brasil'), pin = q('.brasil__pin'), vp = q('.brasil__viewport'), track = q('.brasil__track');
    var bar = q('.brasil__progress i');
    var wide = innerWidth >= 768;
    if (!wide && !full) return false;     // celular sem folga de desempenho → carrossel nativo
    addClass(sec, 'is-hscroll');
    var dist = function () { return Math.max(0, track.scrollWidth - vp.clientWidth + parseFloat(getComputedStyle(vp).paddingLeft)); };
    var move = gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: sec, pin: pin, start: 'top top', end: function () { return '+=' + dist(); },
        scrub: full ? 0.6 : true, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (self) { bar.style.transform = 'scaleX(' + (0.16 + self.progress * 0.84).toFixed(3) + ')'; }
      }
    });
    if (full) {
      qa('.scene').forEach(function (sc) {
        var art = sc.querySelector('.scene__art'), prod = sc.querySelectorAll('.scene__prod'), img = sc.querySelector('.scene__art > img:not(.scene__prod), .scene__pattern');
        if (img) gsap.fromTo(img, { xPercent: -6, scale: 1.12 }, { xPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: sc, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } });
        if (prod.length) gsap.set(prod, { xPercent: -50, x: 0 });
        if (prod.length) gsap.fromTo(prod, { x: 60 }, { x: -60, ease: 'none', scrollTrigger: { trigger: sc, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } });
        gsap.from(sc.querySelector('.scene__txt'), { opacity: 0, y: 30, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: sc, containerAnimation: move, start: 'left 75%', toggleActions: 'play none none reverse' } });
        void art;
      });
    }
    return true;
  }

  /* 04 — coleções: entrada do carrossel */
  function cols() {
    gsap.from('.cols__track', { x: 120, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.cols__viewport', start: 'top 80%', toggleActions: 'play none none reverse' } });
  }

  /* 05 — câmera macro: aproxima de cada detalhe enquanto o texto acompanha */
  function details(full) {
    if (innerWidth < 768) return;
    var sec = q('.det'), frame = q('.det__frame'), img = q('.det__img'), lens = q('.det__lens');
    var items = qa('.det__item');
    addClass(sec, 'is-zoom');
    var focus = items.map(function (it) { var f = it.getAttribute('data-focus').split(',').map(parseFloat); return { x: f[0], y: f[1], s: full ? f[2] : Math.min(f[2], 2.2) }; });
    var at = function (f) {
      return {
        x: function () { var w = frame.offsetWidth; return w / 2 - f.x * w * f.s; },
        y: function () { var h = frame.offsetHeight; return h / 2 - f.y * h * f.s; },
        scale: f.s
      };
    };
    gsap.set(img, { transformOrigin: '0 0' });
    var tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: sec, start: 'top top', end: 'bottom bottom', scrub: full ? 0.8 : true, invalidateOnRefresh: true,
        onUpdate: function (self) {
          var i = Math.min(items.length - 1, Math.max(0, Math.floor((self.progress - 0.04) / 0.92 * items.length)));
          items.forEach(function (it, n) { it.classList.toggle('is-active', n === i); });
        }
      }
    });
    tl.to({}, { duration: 0.5 });
    focus.forEach(function (f, i) {
      var p = at(f);
      tl.to(img, { x: p.x, y: p.y, scale: p.scale, duration: 1 }, i === 0 ? '>' : '>-0.1')
        .to(lens, { opacity: 1, scale: 1, duration: 0.4 }, '<0.5')
        .to({}, { duration: 0.9 });
    });
    tl.to(img, { x: 0, y: 0, scale: 1, duration: 1 }).to(lens, { opacity: 0, scale: 0.9, duration: 0.4 }, '<');
  }

  /* 06 — linha do tempo */
  function history() {
    gsap.fromTo('.hist__line i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.hist__list', start: 'top 85%', end: 'bottom 60%', scrub: true } });
    gsap.from('.era', { y: 60, opacity: 0, duration: 1, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: '.hist__list', start: 'top 82%', toggleActions: 'play none none reverse' } });
    gsap.from('.era__art', { clipPath: 'inset(0 0 100% 0 round 18px)', duration: 1.2, stagger: 0.14, ease: 'power3.inOut', scrollTrigger: { trigger: '.hist__list', start: 'top 82%', toggleActions: 'play none none reverse' } });
  }

  /* 07 — encerramento */
  function closing(full) {
    var sec = q('.end');
    if (full) gsap.fromTo('.end__bg img', { scale: 1.18, yPercent: -4 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.from('.end__title .line > span', { yPercent: 115, duration: 1.3, stagger: 0.16, ease: 'power3.out', scrollTrigger: { trigger: '.end__title', start: 'top 80%', toggleActions: 'play none none reverse' } });
    gsap.from('.end__copy .btn, .sig', { opacity: 0, y: 30, duration: 1, stagger: 0.15, ease: 'power2.out', scrollTrigger: { trigger: '.end__title', start: 'top 70%', toggleActions: 'play none none reverse' } });
  }

  /* Abertura (só se a página abrir no topo) */
  function intro(full) {
    if (scrollY > 40) return;
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero__bg img', { scale: 1.12, duration: full ? 2 : 1.2, ease: 'power2.out' }, 0)
      .from('.hero__title .line > span', { yPercent: 110, duration: 1.1, stagger: 0.1 }, 0.15)
      .from('.hero__sub, .hero__copy .btn', { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.55);
    // o produto já aparece na primeira pintura (é o LCP); a abertura só o "assenta" com um leve impulso
    tl.from('.prod--hero .prod__swap', { y: 26, rotation: 3, duration: 1.6, ease: 'power3.out' }, 0);
    if (full) tl.from('.hero__palm img', { xPercent: 18, yPercent: -18, rotation: 6, duration: 1.8, ease: 'power2.out' }, 0);
  }

  HV.buildScroll = function (mode) {
    var full = mode === 'full';
    gsap.registerPlugin(ScrollTrigger);
    ctx = gsap.context(function () {
      journey(full);
      titles();
      brasil(full);
      cols();
      details(full);
      history();
      closing(full);
      intro(full);
    });
    ScrollTrigger.refresh();
  };

  HV.teardownScroll = function () {
    var cfg = q('.config');
    if (HV._cfgFocus) { cfg.removeEventListener('focusin', HV._cfgFocus); HV._cfgFocus = null; }
    if (ctx) { ctx.revert(); ctx = null; }
    addedClasses.forEach(function (a) { a[0].classList.remove(a[1]); });
    addedClasses = [];
    q('.prod--hero').classList.remove('is-gone');
    q('.prod--config').classList.remove('is-live');
    cfg.classList.remove('is-live');
    HV.journeyState = { progress: 0, tone: 'light' };
    HV.journeyTl = null;
  };
  HV.SWAP_AT = SWAP_AT;
})();
