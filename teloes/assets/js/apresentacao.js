/*
 * 10 · MODO APRESENTAÇÃO COMERCIAL
 * Visualização independente (#apresentacao), palco 1600×900 escalado.
 * Transição entre slides: módulos de painel que acendem e apagam em diagonal.
 * Teclado (← → espaço PgUp PgDn Home End F Esc), toque, progresso,
 * tela cheia, retorno ao site e exportação para PDF (impressão do navegador).
 * Fotografias, vídeos e motions ficam em slides separados.
 */
(function () {
  'use strict';
  var M = window.TCM, TC = window.TC, $ = M.$, $$ = M.$$;
  var view = $('#apresentacao-view'), deck = $('#deck'), fx = $('#deck-fx');
  var ctx = fx.getContext && fx.getContext('2d');
  var cur = 0, slides = [], aberto = false, animando = false, origemFoco = null;
  var IG = 'https://www.instagram.com/' + TC.contato.instagram + '/';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function box(x, y, w, h, extra) { return 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;' + (h ? 'height:' + h + 'px;' : '') + (extra || ''); }
  function foto(f, x, y, w, h) {
    if (!f) return '';
    var u = M.srcset(f);
    return '<img src="' + u.max + '" alt="' + esc(f.alt) + '" style="' + box(x, y, w, h, 'object-fit:cover;background:' + f.cor) + '" loading="lazy">';
  }
  function nome(slug) { return esc(M.nomeEvento(slug)); }
  function comp(slug) { var e = TC.eventos[slug] || {}; return e.complemento ? esc(e.complemento) : ''; }
  var LOGO = 'assets/img/logo/tc-assinatura-branca.png';
  function rodape(n) {
    return '<div class="sl__foot"><img src="' + LOGO + '" alt=""><span>Grupo Telões &amp; Cia · @' + esc(TC.contato.instagram) + '</span><span class="mono">' + String(n).padStart(2, '0') + '</span></div>';
  }
  function linkVideo(tipo, id) {
    return TC.siteUrl ? TC.siteUrl.replace(/\/$/, '') + '/#' + tipo + '/' + id : IG;
  }

  /* ---------------- composição dos slides ---------------- */
  function montar() {
    var html = [], n = 0, fotoPor = {}, evs = [];
    TC.fotos.forEach(function (f) { if (!fotoPor[f.evento]) { fotoPor[f.evento] = []; evs.push(f.evento); } fotoPor[f.evento].push(f); });
    var data = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    var cliente = ''; try { cliente = localStorage.getItem('tc-apres-cliente') || ''; } catch (e) {}

    // 1 · capa
    html.push('<section class="sl" aria-label="Capa">' +
      foto(TC.fotos[1], 700, 0, 900, 900) +
      '<div style="' + box(560, 0, 520, 900, 'background:linear-gradient(90deg,#060d1d 0%,rgba(6,13,29,.85) 45%,rgba(6,13,29,0))') + '"></div>' +
      '<img src="' + LOGO + '" alt="T&amp;C" style="' + box(80, 96, 260, 0, 'height:auto') + '">' +
      '<p class="sl__k" style="' + box(80, 420, 600) + '">Apresentação comercial</p>' +
      '<h2 class="sl__h" style="' + box(80, 460, 700) + '">Grupo Telões<br>&amp; Cia</h2>' +
      '<p class="sl__s" style="' + box(80, 720, 620) + '">Preparado para <span class="sl__edit" contenteditable="true" spellcheck="false" data-ph="nome do cliente" id="sl-cliente">' + esc(cliente) + '</span></p>' +
      '<p class="sl__s" style="' + box(80, 770, 620) + '">' + esc(data) + '</p>' +
      '</section>');

    // 2 · a empresa
    var b = TC.bastidores, hist = (TC.empresa.historia || [])[0] || 'Bastidores da equipe Telões & Cia: alinhamento, troca de ideias e planejamento.';
    html.push('<section class="sl" aria-label="A T&amp;C">' +
      '<img src="' + b.pasta + '/' + b.id + '-capa.jpg" alt="Equipe T&amp;C em reunião" style="' + box(80, 70, 410, 730, 'object-fit:cover') + '">' +
      '<p class="sl__k" style="' + box(620, 90, 600) + '">A T&amp;C</p>' +
      '<h2 class="sl__h sl__h--m" style="' + box(620, 130, 860) + '">Planejamento é<br>trabalho de equipe.</h2>' +
      '<p class="sl__p" style="' + box(620, 330, 760) + '">' + esc(hist) + '</p>' +
      '<p class="sl__s" style="' + box(620, 690, 860, 0, 'line-height:1.9') + '">' + TC.solucoes.map(function (s) { return esc(s.nome); }).join('&nbsp;&nbsp;·&nbsp;&nbsp;') + '</p>' +
      rodape(++n + 1) + '</section>');

    // 3 · soluções
    var fs = TC.fotos.filter(function (f) { return f.arquivo === TC.solucoes[0].foto; })[0];
    html.push('<section class="sl" aria-label="Soluções">' +
      '<p class="sl__k" style="' + box(80, 90, 600) + '">Soluções</p>' +
      '<ol style="' + box(80, 150, 760) + '">' + TC.solucoes.map(function (s, i) {
        return '<li style="display:flex;gap:28px;align-items:baseline;padding:18px 0;border-bottom:1px solid rgba(150,180,235,.18)">' +
          '<span class="mono" style="font-size:15px;color:#43c3ec">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span><b style="display:block;font-family:var(--f-disp);font-stretch:80%;font-weight:600;font-size:44px;line-height:1.05;color:#fff">' + esc(s.nome) + '</b>' +
          '<span style="font-size:19px;color:#a7b4cc">' + esc(s.texto) + '</span></span></li>';
      }).join('') + '</ol>' +
      foto(fs, 920, 70, 600, 730) + rodape(++n + 1) + '</section>');

    // 4.. · produções (somente fotos), uma composição por evento
    evs.forEach(function (slug, ei) {
      var f = fotoPor[slug], t = ei % 3, s = '';
      var titulo = function (x, y, w) {
        return '<p class="sl__k" style="' + box(x, y, w) + '">Produção ' + String(ei + 1).padStart(2, '0') + ' · ' + f.length + ' fotografias</p>' +
          '<h2 class="sl__h sl__h--m" style="' + box(x, y + 40, w) + '">' + nome(slug) + '</h2>' +
          (comp(slug) ? '<p class="sl__p" style="' + box(x, y + 40 + (M.nomeEvento(slug).length * 30 > w ? 150 : 84), w, 0, 'font-style:italic;color:#a7b4cc') + '">' + comp(slug) + '</p>' : '');
      };
      if (t === 0) {
        s = foto(f[0], 80, 70, 730, 730) + titulo(880, 90, 640) +
          foto(f[1], 880, 600, 200, 200) + foto(f[2], 1100, 600, 200, 200) + foto(f[3], 1320, 600, 200, 200);
      } else if (t === 1) {
        s = foto(f[0], 0, 0, 1600, 540) + titulo(80, 590, 700) +
          foto(f[1], 880, 590, 300, 210) + foto(f[2], 1220, 590, 300, 210) + foto(f[3], 540, 590, 300, 210);
      } else {
        s = titulo(80, 90, 540) + foto(f[0], 680, 70, 840, 500) +
          foto(f[1], 80, 470, 540, 330) + foto(f[2], 680, 600, 300, 200) + foto(f[3], 1000, 600, 300, 200);
      }
      html.push('<section class="sl" aria-label="' + nome(slug) + '">' + s + rodape(++n + 1) + '</section>');
    });

    // vídeos e motions: thumbnails + link de reprodução / QR
    function slideMidia(tipo, itens, rotulo, titulo) {
      if (!itens.length) return;
      var grupos = [], idx = {};
      itens.forEach(function (it) { if (!(it.evento in idx)) { idx[it.evento] = grupos.length; grupos.push({ slug: it.evento, itens: [] }); } grupos[idx[it.evento]].itens.push(it); });
      var porSlide = 4;
      for (var p = 0; p < grupos.length; p += porSlide) {
        var gs = grupos.slice(p, p + porSlide), colW = Math.floor((1440 - (gs.length - 1) * 40) / Math.max(gs.length, 3));
        var umQR = !TC.siteUrl;
        var cols = gs.map(function (g, k) {
          var it = g.itens[0], x = 80 + k * (colW + 40);
          var th = Math.min(400, Math.round(colW * 0.62 * it.h / it.w)), tw = Math.round(th * it.w / it.h);
          var href = '#' + (tipo === 'motions' ? 'motion' : 'video') + '/' + it.id;
          return '<div style="' + box(x, 200, colW, 640) + '">' +
            '<a href="' + href + '" data-print-href="' + esc(linkVideo(tipo === 'motions' ? 'motion' : 'video', it.id)) + '" style="display:block;width:' + tw + 'px;height:' + th + 'px;position:relative">' +
            '<img src="' + it.pasta + '/' + it.id + '-capa.jpg" alt="" style="width:100%;height:100%;object-fit:cover">' +
            '<span style="position:absolute;left:14px;bottom:14px;width:48px;height:48px;border-radius:50%;border:1px solid rgba(255,255,255,.8)"><i style="position:absolute;left:19px;top:15px;border-left:13px solid #fff;border-top:9px solid transparent;border-bottom:9px solid transparent"></i></span></a>' +
            '<p style="margin-top:20px;font-family:var(--f-disp);font-stretch:80%;font-weight:600;font-size:28px;line-height:1.1;color:#fff">' + nome(g.slug) + '</p>' +
            '<p class="mono" style="margin-top:8px;font-size:14px">' + g.itens.length + ' ' + rotulo.toLowerCase() + (g.itens.length > 1 ? 's' : '') + ' · ' + M.tempo(it.duracao) + '</p>' +
            (umQR ? '' : '<div class="sl__qr" style="margin-top:14px"><img src="assets/qr/' + it.id + '.svg" alt="QR code para assistir"></div>') +
            '</div>';
        }).join('');
        var qr = umQR ? '<div style="' + box(1300, 70, 220) + 'display:flex;gap:16px;align-items:center"><div class="sl__qr"><img src="assets/qr/instagram.svg" alt="QR code do Instagram"></div></div>' +
          '<p class="sl__s" style="' + box(80, 150, 900, 0, 'font-size:17px') + '">Vídeos completos no Instagram @' + esc(TC.contato.instagram) + '</p>' : '';
        html.push('<section class="sl" aria-label="' + titulo + '">' +
          '<p class="sl__k" style="' + box(80, 70, 600) + '">' + titulo + '</p>' +
          '<h2 class="sl__h sl__h--m" style="' + box(80, 96, 1100, 0, 'font-size:48px') + '">' + (tipo === 'motions' ? 'Motions produzidos por evento' : 'Registros em vídeo por evento') + '</h2>' +
          qr + cols + rodape(++n + 1) + '</section>');
      }
    }
    slideMidia('videos', TC.videos, 'Vídeo', 'Vídeos de eventos');
    slideMidia('motions', TC.motions, 'Motion', 'Motions');

    // contato
    var c = TC.contato;
    var canal = c.whatsapp
      ? '<p class="sl__k" style="' + box(80, 610, 600, 0, 'color:rgba(255,255,255,.75)') + '">WhatsApp</p><p style="' + box(80, 640, 900, 0, 'font-size:52px;font-weight:560;color:#fff') + '">' + esc(c.whatsappExibicao || c.whatsapp) + '</p>'
      : '<p class="sl__k" style="' + box(80, 610, 600, 0, 'color:rgba(255,255,255,.75)') + '">Instagram</p><p style="' + box(80, 640, 900, 0, 'font-size:52px;font-weight:560;color:#fff') + '">@' + esc(c.instagram) + '</p>';
    html.push('<section class="sl" aria-label="Contato" style="background:linear-gradient(160deg,#060d1d 0%,#0a2459 45%,#1846b8 100%)">' +
      '<img src="' + LOGO + '" alt="T&amp;C" style="' + box(80, 90, 330, 0, 'height:auto') + '">' +
      '<h2 class="sl__h" style="' + box(80, 330, 1300, 0, 'font-size:112px') + '">Vamos falar sobre<br>o seu próximo evento.</h2>' + canal +
      (c.email ? '<p class="sl__s" style="' + box(80, 730, 900, 0, 'color:rgba(255,255,255,.8)') + '">' + esc(c.email) + '</p>' : '') +
      '<div class="sl__qr" style="' + box(1360, 640, 160, 160) + '"><img src="assets/qr/' + (c.whatsapp ? 'whatsapp' : 'instagram') + '.svg" alt="QR code de contato"></div>' +
      '</section>');

    deck.innerHTML = html.join('');
    slides = $$('.sl', deck);
    var ed = $('#sl-cliente');
    if (ed) ed.addEventListener('input', function () { try { localStorage.setItem('tc-apres-cliente', ed.textContent.trim()); } catch (e) {} });
    $$('a[href^="#video/"],a[href^="#motion/"]', deck).forEach(function (a) { a.addEventListener('click', function () { fechar(true); }); });
  }

  /* ---------------- escala / navegação ---------------- */
  function escala() {
    var s = Math.min(innerWidth / 1600, (innerHeight - (innerWidth < 760 ? 90 : 0)) / 900);
    view.style.setProperty('--s', s.toFixed(4));
    deck.style.setProperty('--s', s.toFixed(4)); fx.style.setProperty('--s', s.toFixed(4));
  }
  function mostrar(i) {
    slides.forEach(function (s, k) { s.classList.toggle('is-cur', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    cur = i;
    $('#pr-n').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    $('#pr-bar').parentNode.style.setProperty('--p', ((i + 1) / slides.length).toFixed(3));
    $('#pr-bar').style.setProperty('--p', ((i + 1) / slides.length).toFixed(3));
  }
  function ir(i) {
    if (i < 0 || i >= slides.length || i === cur || animando) return;
    if (M.reduz || !ctx) { mostrar(i); return; }
    painel(i > cur ? 1 : -1, function () { mostrar(i); });
  }

  // transição em módulos de LED (16×9 módulos de 100px)
  function painel(dir, troca) {
    animando = true;
    fx.width = 1600; fx.height = 900;
    var t0 = performance.now(), trocou = false, D_IN = 260, D_OUT = 300, SPREAD = 150, TILE = 100;
    function prog(t, i, j, dur) {
      var ord = dir > 0 ? (i + j) / 23 : (15 - i + 8 - j) / 23;
      return Math.max(0, Math.min(1, (t - ord * SPREAD) / (dur - SPREAD)));
    }
    function f(now) {
      var t = now - t0;
      ctx.clearRect(0, 0, 1600, 900);
      var fase = t < D_IN ? 0 : 1, tt = fase ? t - D_IN : t;
      if (fase && !trocou) { trocou = true; troca(); }
      for (var j = 0; j < 9; j++) for (var i = 0; i < 16; i++) {
        var p = prog(tt, i, j, fase ? D_OUT : D_IN);
        var a = fase ? 1 - p : p;
        if (a <= 0) continue;
        var x = i * TILE, y = j * TILE;
        ctx.fillStyle = 'rgba(4,9,20,' + a.toFixed(3) + ')';
        ctx.fillRect(x, y, TILE, TILE);
        var edge = Math.sin(p * Math.PI) * 0.5;
        if (edge > 0.02) {
          ctx.strokeStyle = 'rgba(67,195,236,' + edge.toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 4.5, y + 4.5, TILE - 9, TILE - 9);
        }
      }
      if (t < D_IN + D_OUT) requestAnimationFrame(f);
      else { ctx.clearRect(0, 0, 1600, 900); animando = false; }
    }
    requestAnimationFrame(f);
  }

  /* ---------------- abrir / fechar ---------------- */
  function abrir() {
    if (aberto) return;
    aberto = true;
    origemFoco = document.activeElement;
    M.transicao(function () {
      if (!slides.length) montar();
      escala();
      view.hidden = false;
      mostrar(cur || 0);
      document.body.style.overflow = 'hidden';
      window.TCFlow && TCFlow.pausar(true);
      window.TCPlayer && TCPlayer.pausarTodos();
      $('#pr-next').focus();
    });
    ocioso();
  }
  function fechar(manterHash) {
    if (!aberto) return;
    aberto = false;
    M.transicao(function () {
      view.hidden = true;
      document.body.style.overflow = '';
      window.TCFlow && TCFlow.pausar(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    });
    if (!manterHash && location.hash === '#apresentacao') history.replaceState(null, '', location.pathname + location.search);
    if (origemFoco && origemFoco.focus) setTimeout(function () { origemFoco.focus({ preventScroll: true }); }, 400);
  }
  function rota() { location.hash === '#apresentacao' ? abrir() : fechar(true); }
  addEventListener('hashchange', rota);
  addEventListener('resize', function () { if (aberto) escala(); });

  $('#pr-back').addEventListener('click', function () { fechar(); });
  $('#pr-prev').addEventListener('click', function () { ir(cur - 1); });
  $('#pr-next').addEventListener('click', function () { ir(cur + 1); });
  $('#pr-fs').addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (view.requestFullscreen) view.requestFullscreen().catch(function () {});
  });
  $('#pr-pdf').addEventListener('click', function () { imprimir(); });

  view.addEventListener('keydown', function (e) {
    if (e.target.isContentEditable) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.target.blur(); } return; }
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); ir(cur + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); ir(cur - 1); }
    else if (k === 'Home') ir(0);
    else if (k === 'End') ir(slides.length - 1);
    else if (k === 'Escape' && !document.fullscreenElement) fechar();
    else if (k === 'f' || k === 'F') $('#pr-fs').click();
    M.prenderFoco(view, e);
  });
  var tx = null, ty = null;
  view.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  view.addEventListener('touchend', function (e) {
    if (tx == null) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) ir(cur + (dx < 0 ? 1 : -1));
    tx = null;
  });

  // interface some após inatividade (só com mouse)
  var tIdle = 0;
  function ocioso() {
    view.classList.remove('is-idle');
    clearTimeout(tIdle);
    if (!M.toque) tIdle = setTimeout(function () { if (!view.contains(document.activeElement) || document.activeElement === document.body || document.activeElement.closest('.sl')) view.classList.add('is-idle'); }, 2600);
  }
  view.addEventListener('mousemove', ocioso);
  view.addEventListener('keydown', ocioso);

  /* ---------------- PDF ---------------- */
  function prepararImpressao() {
    if (!slides.length) montar();
    $$('a[data-print-href]', deck).forEach(function (a) { a.__h = a.getAttribute('href'); a.setAttribute('href', a.dataset.printHref); });
    document.documentElement.classList.add('printing-deck');
    view.hidden = false;
  }
  function restaurar() {
    $$('a[data-print-href]', deck).forEach(function (a) { if (a.__h) a.setAttribute('href', a.__h); });
    document.documentElement.classList.remove('printing-deck');
    if (!aberto) view.hidden = true;
  }
  function imprimir() {
    prepararImpressao();
    // garante que todas as imagens dos slides estejam carregadas antes de imprimir
    var imgs = $$('img', deck);
    imgs.forEach(function (i) { i.loading = 'eager'; });
    Promise.all(imgs.map(function (i) { return i.complete ? 0 : new Promise(function (r) { i.onload = i.onerror = r; }); }))
      .then(function () { window.print(); });
  }
  addEventListener('afterprint', restaurar);
  window.TCDeck = { abrir: abrir, fechar: fechar, ir: ir, prepararImpressao: prepararImpressao, total: function () { return slides.length; } };

  if (location.hash === '#apresentacao') setTimeout(abrir, 0);
})();
