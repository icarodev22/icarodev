/*
 * SITE — header, menu, hero, história, soluções, produções, visualização
 * imersiva, vídeos, motions, contato, links diretos e modo revisão.
 */
(function () {
  'use strict';
  var M = window.TCM, TC = window.TC, el = M.el, $ = M.$, $$ = M.$$;
  var html = document.documentElement;
  var revisao = /[?&]revisao/.test(location.search);

  /* =================== HEADER =================== */
  var hd = $('#hd'), bar = $('.hd__bar'), navLinks = $$('.hd__nav a');
  var lastY = scrollY, menuAberto = false;
  function onScroll() {
    var y = scrollY, dy = y - lastY;
    hd.classList.toggle('is-solid', y > 24);
    if (!menuAberto && !hd.contains(document.activeElement)) {
      if (y > 360 && dy > 6) hd.classList.add('is-hidden');
      else if (dy < -6 || y < 360) hd.classList.remove('is-hidden');
    }
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true });
  hd.addEventListener('focusin', function () { hd.classList.remove('is-hidden'); });
  onScroll();

  function marcar(id) {
    var a = null;
    navLinks.forEach(function (l) { var on = l.dataset.nav === id; l.classList.toggle('is-on', on); if (on) { a = l; l.setAttribute('aria-current', 'true'); } else l.removeAttribute('aria-current'); });
    if (!a || !bar) { bar && bar.style.setProperty('--o', 0); return; }
    var nav = bar.parentNode.getBoundingClientRect(), r = a.getBoundingClientRect();
    bar.style.setProperty('--x', (r.left - nav.left) + 'px');
    bar.style.setProperty('--w', (r.width / 100).toFixed(3));
    bar.style.setProperty('--o', 1);
  }
  var secAtual = 'inicio';
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { secAtual = e.target.dataset.sec; marcar(secAtual); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('[data-sec]').forEach(function (s) { sio.observe(s); });
  }
  addEventListener('resize', function () { marcar(secAtual); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { marcar(secAtual); });

  /* =================== MENU MOBILE =================== */
  var menu = $('#menu'), bMenu = $('.hd__menu'), bFechar = $('.menu__close');
  function abrirMenu() {
    menuAberto = true;
    menu.hidden = false;
    requestAnimationFrame(function () { menu.classList.add('is-open'); });
    bMenu.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { bFechar.focus(); }, 60);
  }
  function fecharMenu(semFoco) {
    if (!menuAberto) return;
    menuAberto = false;
    menu.classList.remove('is-open');
    bMenu.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(function () { if (!menuAberto) menu.hidden = true; }, 600);
    if (!semFoco) bMenu.focus();
  }
  bMenu.addEventListener('click', abrirMenu);
  bFechar.addEventListener('click', function () { fecharMenu(); });
  menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharMenu(); M.prenderFoco(menu, e); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { fecharMenu(true); }); });

  /* =================== HERO =================== */
  var heroBg = $('.hero__bg'), heroIn = $('.hero__in');
  M.parallax($('.hero__bg picture'), -0.22);
  if (!M.reduz && !M.toque && !M.leve && matchMedia('(min-width: 980px)').matches) {
    var mx = 0, my = 0, pend = false;
    $('.hero').addEventListener('pointermove', function (e) {
      mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
      if (pend) return; pend = true;
      requestAnimationFrame(function () {
        pend = false;
        heroBg.style.transform = 'translate3d(' + (mx * -14).toFixed(1) + 'px,' + (my * -10).toFixed(1) + 'px,0)';
        heroIn.style.transform = 'translate3d(' + (mx * 6).toFixed(1) + 'px,' + (my * 4).toFixed(1) + 'px,0)';
      });
    });
    $('.hero').addEventListener('pointerleave', function () { heroBg.style.transform = heroIn.style.transform = ''; });
  }

  /* =================== NOSSA HISTÓRIA =================== */
  var corpo = $('[data-slot="historia"]');
  (TC.empresa.historia || []).forEach(function (p) { corpo.appendChild(el('p', { text: p })); });
  if (revisao && !(TC.empresa.historia || []).length) corpo.appendChild(el('p', { class: 'pend', text: '[Texto institucional da T&C — aguardando envio]' }));

  var film = $('#film'), filmStage = $('.film__stage', film), filmPlayer = null;
  $('.film__play', film).addEventListener('click', function () {
    if (!filmPlayer) {
      filmPlayer = new window.TCPlayer(TC.bastidores, { rotulo: 'vídeo de bastidores da equipe T&C' });
      filmStage.appendChild(filmPlayer.el);
    }
    filmStage.hidden = false;
    film.classList.add('is-open');
    filmPlayer.tocar();
    setTimeout(function () { var b = $('.pl__b', filmPlayer.el); b && b.focus({ preventScroll: true }); }, 400);
  });
  $('.film__lbl em', film).textContent = M.tempo(TC.bastidores.duracao);

  /* =================== SOLUÇÕES =================== */
  var fotoPorId = {};
  TC.fotos.forEach(function (f) { fotoPorId[f.arquivo] = f; });
  var solList = $('#sol-list'), solView = $('#sol-view');
  function verSol(i) {
    $$('.sol__it', solList).forEach(function (li, k) { li.classList.toggle('is-on', k === i); });
    var s = TC.solucoes[i], f = fotoPorId[s.foto];
    if (!f || !solView || solView.__i === i) return;
    solView.__i = i;
    var u = M.srcset(f);
    var img = el('img', { src: u.src, srcset: u.srcset, sizes: '36vw', alt: '' });
    var antigos = $$('img', solView);
    img.addEventListener('load', function () {
      img.classList.add('is-in');
      setTimeout(function () { antigos.forEach(function (o) { o.remove(); }); }, 800);
    });
    solView.appendChild(img);
  }
  TC.solucoes.forEach(function (s, i) {
    var f = fotoPorId[s.foto], th = null;
    if (f) th = el('img', { class: 'sol__th', src: M.srcset(f).mini, alt: '', loading: 'lazy', width: 76, height: 76 });
    var b = el('button', { class: 'sol__btn', type: 'button', 'aria-describedby': 'sol-tx-' + i }, [
      el('span', { class: 'sol__n', text: String(i + 1).padStart(2, '0') }),
      el('span', { class: 'sol__nm', text: s.nome }), th,
      el('span', { class: 'sol__tx', id: 'sol-tx-' + i, text: s.texto })
    ]);
    ['pointerenter', 'focus', 'click'].forEach(function (ev) { b.addEventListener(ev, function () { verSol(i); }); });
    solList.appendChild(el('li', { class: 'sol__it', 'data-reveal': 'text' }, [b]));
  });
  verSol(0);

  /* =================== PRODUÇÕES (somente fotos) =================== */
  var eventosFoto = [], porEv = {};
  TC.fotos.forEach(function (f) {
    if (!porEv[f.evento]) { porEv[f.evento] = []; eventosFoto.push(f.evento); }
    porEv[f.evento].push(f);
  });
  $('#prod-count').textContent = eventosFoto.length + ' eventos · ' + TC.fotos.length + ' fotografias';
  var caps = $('#prod-chapters'), LAY = ['lay-a', 'lay-b', 'lay-c'];
  eventosFoto.forEach(function (slug, ei) {
    var fotos = porEv[slug], ev = TC.eventos[slug] || {};
    var abrir = el('button', { class: 'chap__open lnk', type: 'button' }, [
      el('span', { text: 'Ver em tela cheia' }), el('small', { text: String(fotos.length).padStart(2, '0') }), el('i', { class: 'arw', 'aria-hidden': 'true' })]);
    abrir.addEventListener('click', function () { Viewer.abrir(ei, 0, null, abrir); });
    var hdr = el('header', { class: 'chap__hd', 'data-reveal': 'text' }, [
      el('span', { class: 'chap__i', text: String(ei + 1).padStart(2, '0') }),
      el('h3', { class: 'chap__nm' }, [M.nomeEvento(slug), ev.complemento ? el('span', { class: 'chap__cp', text: ev.complemento }) : null]),
      abrir
    ]);
    var grid = el('div', { class: 'chap__grid ' + LAY[ei % 3] });
    var dots = el('div', { class: 'dots', 'aria-hidden': 'true' });
    fotos.forEach(function (f, fi) {
      var u = M.srcset(f), lead = fi === 0;
      var img = el('img', {
        src: u.src, srcset: u.srcset, alt: f.alt || '', width: f.w, height: f.h, decoding: 'async',
        loading: ei === 0 && fi < 2 ? 'eager' : 'lazy', class: 'is-loading',
        sizes: lead ? '(max-width: 760px) 84vw, 60vw' : '(max-width: 760px) 84vw, 36vw', style: '--ar:' + f.w + '/' + f.h
      });
      var fig = el('figure', { class: 'ph', 'data-reveal': lead ? 'photo' : 'soft', style: '--ph-c:' + f.cor, 'data-land': f.w > f.h * 1.05 ? '1' : null });
      img.addEventListener('load', function () { img.classList.remove('is-loading'); });
      img.addEventListener('error', function () { img.classList.remove('is-loading'); fig.classList.add('is-err'); img.style.opacity = 0; });
      if (img.complete && img.naturalWidth) img.classList.remove('is-loading');
      var btn = el('button', { class: 'ph__btn', type: 'button', 'aria-label': 'Abrir fotografia ' + (fi + 1) + ' de ' + fotos.length + ' — ' + M.nomeEvento(slug) }, [
        img, el('span', { class: 'ph__info', 'aria-hidden': 'true' }, [el('span', { text: M.nomeEvento(slug) }), el('span', { class: 'mono', text: (fi + 1) + ' / ' + fotos.length })])
      ]);
      btn.addEventListener('click', function () { Viewer.abrir(ei, fi, btn.getBoundingClientRect(), btn); });
      fig.appendChild(btn);
      grid.appendChild(fig);
      if (!lead && fi % 2 === 1) M.parallax(btn, 0.12);
      dots.appendChild(el('i', { class: fi === 0 ? 'is-on' : '' }));
    });
    grid.addEventListener('scroll', function () {
      var w = grid.firstChild ? grid.firstChild.getBoundingClientRect().width + 10 : 1;
      var k = Math.round(grid.scrollLeft / w);
      Array.prototype.forEach.call(dots.children, function (d, j) { d.classList.toggle('is-on', j === k); });
    }, { passive: true });
    caps.appendChild(el('article', { class: 'chap wrap' + (ei % 3 === 1 ? ' chap--r' : ''), 'aria-label': M.nomeEvento(slug) }, [hdr, grid, dots]));
  });

  /* =================== VISUALIZAÇÃO IMERSIVA =================== */
  var Viewer = (function () {
    var box = $('#viewer'), img0 = $('#vw-img'), fig = $('.vw__fig', box), strip = $('#vw-strip');
    var ev = 0, i = 0, origem = null;
    function fotosEv() { return porEv[eventosFoto[ev]]; }
    function render(dir) {
      var fs = fotosEv(), f = fs[i], slug = eventosFoto[ev], e = TC.eventos[slug] || {};
      $('#vw-ev').textContent = M.nomeEvento(slug);
      $('#vw-cp').textContent = e.complemento || '';
      $('#vw-n').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(fs.length).padStart(2, '0');
      var u = M.srcset(f);
      var novo = el('img', { src: u.max, srcset: u.srcset, sizes: '100vw', alt: f.alt || '' });
      var velhos = $$('img', fig);
      if (dir && !M.reduz) { novo.className = 'is-new' + (dir < 0 ? ' from-l' : ''); }
      fig.appendChild(novo);
      var limpar = function () { velhos.forEach(function (o) { o.remove(); }); };
      if (dir && !M.reduz) setTimeout(limpar, 780); else limpar();
      if (strip.__ev !== ev) {
        strip.__ev = ev; strip.innerHTML = '';
        fs.forEach(function (ff, k) {
          var b = el('button', { type: 'button', role: 'tab', 'aria-label': 'Fotografia ' + (k + 1) }, [el('img', { src: M.srcset(ff).mini, alt: '', loading: 'lazy' })]);
          b.addEventListener('click', function () { ir(k - i); });
          strip.appendChild(b);
        });
      }
      Array.prototype.forEach.call(strip.children, function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      var n = eventosFoto.length;
      var pe = (ev - 1 + n) % n, ne = (ev + 1) % n;
      var bp = $('#vw-prev-ev'), bn = $('#vw-next-ev');
      bp.innerHTML = ''; bn.innerHTML = '';
      bp.append(el('small', { text: 'Evento anterior' }), M.nomeEvento(eventosFoto[pe]));
      bn.append(el('small', { text: 'Próximo evento' }), M.nomeEvento(eventosFoto[ne]));
      bp.hidden = bn.hidden = n < 2;
      // pré-carrega a próxima foto
      var prox = fs[i + 1]; if (prox) { var pi = new Image(); pi.src = M.srcset(prox).max; }
    }
    function ir(d) {
      if (!d) return;
      var fs = fotosEv();
      i += d;
      if (i >= fs.length) { ev = (ev + 1) % eventosFoto.length; i = 0; }
      else if (i < 0) { ev = (ev - 1 + eventosFoto.length) % eventosFoto.length; i = porEv[eventosFoto[ev]].length - 1; }
      render(d);
    }
    function trocarEvento(d) {
      M.transicao(function () {
        ev = (ev + d + eventosFoto.length) % eventosFoto.length; i = 0; render(0);
      });
    }
    function abrir(e, k, rect, de) {
      ev = e; i = k; origem = de || document.activeElement;
      strip.__ev = -1;
      fig.innerHTML = '';
      render(0);
      box.hidden = false;
      if (rect && !M.reduz) {
        var W = innerWidth, H = innerHeight;
        box.style.setProperty('--from', 'inset(' + rect.top + 'px ' + (W - rect.right) + 'px ' + (H - rect.bottom) + 'px ' + rect.left + 'px)');
      } else box.style.setProperty('--from', 'inset(8% 8% 8% 8%)');
      box.classList.remove('is-closing'); box.classList.add('is-opening');
      document.body.style.overflow = 'hidden';
      window.TCFlow && TCFlow.pausar(true);
      window.TCPlayer && TCPlayer.pausarTodos();
      setTimeout(function () { $('.vw__x', box).focus(); }, 50);
    }
    function fechar() {
      if (box.hidden) return;
      var fim = function () { box.hidden = true; box.classList.remove('is-closing'); };
      box.classList.remove('is-opening');
      if (M.reduz) fim(); else { box.classList.add('is-closing'); setTimeout(fim, 360); }
      document.body.style.overflow = '';
      window.TCFlow && TCFlow.pausar(false);
      if (origem && origem.focus) origem.focus({ preventScroll: true });
    }
    $('.vw__x', box).addEventListener('click', fechar);
    $('.vw__nav--p', box).addEventListener('click', function () { ir(-1); });
    $('.vw__nav--n', box).addEventListener('click', function () { ir(1); });
    $('#vw-prev-ev').addEventListener('click', function () { trocarEvento(-1); });
    $('#vw-next-ev').addEventListener('click', function () { trocarEvento(1); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fechar();
      else if (e.key === 'ArrowRight') ir(1);
      else if (e.key === 'ArrowLeft') ir(-1);
      else if (e.key === 'PageDown') trocarEvento(1);
      else if (e.key === 'PageUp') trocarEvento(-1);
      M.prenderFoco(box, e);
    });
    var sx = null, sy0 = null;
    var st = $('#vw-stage');
    st.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy0 = e.touches[0].clientY; }, { passive: true });
    st.addEventListener('touchend', function (e) {
      if (sx == null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) ir(dx < 0 ? 1 : -1);
      sx = null;
    });
    return { abrir: abrir, fechar: fechar };
  })();
  window.TCViewer = Viewer;

  /* =================== VÍDEOS E MOTIONS =================== */
  var vitVideos = new window.TCVitrine($('#showcase-videos'), 'videos');
  var vitMotions = new window.TCVitrine($('#showcase-motions'), 'motions');
  window.TCVitrines = { videos: vitVideos, motions: vitMotions };

  /* =================== CONTATO =================== */
  var ct = TC.contato, acts = $('#ct-acts');
  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>';
  if (ct.whatsapp) {
    acts.appendChild(el('a', { class: 'wa', href: 'https://wa.me/' + ct.whatsapp + (ct.whatsappMensagem ? '?text=' + encodeURIComponent(ct.whatsappMensagem) : ''), target: '_blank', rel: 'noopener' }, [
      el('span', { html: WA, style: 'display:contents' }),
      el('span', { class: 'wa__t' }, [el('small', { text: 'WhatsApp' }), el('b', { text: ct.whatsappExibicao || ct.whatsapp })]),
      el('span', { class: 'wa__a' }, [el('i', { class: 'arw', 'aria-hidden': 'true' })])
    ]));
  } else if (ct.instagram) {
    acts.appendChild(el('a', { class: 'wa', href: 'https://www.instagram.com/' + ct.instagram + '/', target: '_blank', rel: 'noopener' }, [
      el('span', { class: 'wa__t' }, [el('small', { text: 'Instagram' }), el('b', { text: '@' + ct.instagram })]),
      el('span', { class: 'wa__a' }, [el('i', { class: 'arw', 'aria-hidden': 'true' })])
    ]));
    if (revisao) acts.appendChild(el('p', { class: 'pend', text: '[Número de WhatsApp a configurar em assets/js/dados.js]' }));
  }
  if (ct.email) acts.appendChild(el('a', { class: 'lnk ct__alt', href: 'mailto:' + ct.email, text: ct.email }));
  $('#ano').textContent = new Date().getFullYear();

  /* =================== LINKS DIRETOS (#video/id) =================== */
  function rota() {
    var m = /^#(video|motion)\/(.+)$/.exec(location.hash);
    if (!m) return;
    var v = m[1] === 'video' ? vitVideos : vitMotions;
    if (v.abrir && v.abrir(decodeURIComponent(m[2]))) {
      var s = document.getElementById(m[1] === 'video' ? 'videos' : 'motions');
      setTimeout(function () { s.scrollIntoView({ behavior: M.reduz ? 'auto' : 'smooth' }); }, 60);
    }
  }
  addEventListener('hashchange', rota);
  rota();

  /* =================== REVISÃO (?revisao) =================== */
  if (revisao) {
    var falta = [];
    if (!(TC.empresa.historia || []).length) falta.push('Texto institucional (Nossa História).');
    if (!ct.whatsapp) falta.push('Número de WhatsApp — o botão de contato usa o Instagram até lá.');
    Object.keys(TC.eventos).forEach(function (k) { if (!TC.eventos[k].nome) falta.push('Nome oficial do evento "' + k + '" (aparece como "Nome a confirmar").'); });
    if (!TC.motions.length) falta.push('Arquivos de motion (aba Motions vazia).');
    if (!TC.siteUrl) falta.push('Endereço público do site (links/QR do PDF apontam para o Instagram).');
    falta.push('Fotos de montagem para a narrativa preparação → operação → entrega (não recebidas).');
    falta.push('Confirmar a lista de Soluções e os nomes dos eventos transcritos das peças.');
    document.body.appendChild(el('aside', { class: 'rev', 'aria-label': 'Pendências de conteúdo' }, [
      el('h4', { text: 'Modo revisão · conteúdo pendente' }), el('ul', null, falta.map(function (t) { return el('li', { text: t }); }))
    ]));
  }

  /* =================== REVELAÇÕES =================== */
  if (window.TC_ABERTURA) {
    // revela o restante já; o Hero entra quando a abertura termina
    M.revelar(document, function (n) { return !n.closest('.hero'); });
    document.addEventListener('tc:abertura-fim', function () { M.revelar(); }, { once: true });
  } else M.revelar();
})();
