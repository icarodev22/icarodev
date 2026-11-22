/*
 * PLAYER + VITRINE (Vídeos e Motions)
 * - Um único vídeo toca por vez em todo o site.
 * - O arquivo só é requisitado quando o visitante dá play (capa real antes disso).
 * - Proporção original sempre preservada (object-fit: contain).
 * - Controles: reproduzir/pausar, posição, som, tela cheia; erro com nova tentativa.
 */
(function () {
  'use strict';
  var M = window.TCM, el = M.el;
  var todos = new Set();
  var IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/></svg>',
    som: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4.5v15L8 15H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    mudo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4.5v15L8 15H4z"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    tela: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5v1.6H5.6V9zm11-5h5v5h-1.6V5.6H15zM4 15h1.6v3.4H9V20H4zm14.4 0H20v5h-5v-1.6h3.4z"/></svg>'
  };

  function formato(w, h) {
    var r = w / h;
    if (Math.abs(r - 16 / 9) < 0.03) return '16:9';
    if (Math.abs(r - 9 / 16) < 0.02) return '9:16';
    if (Math.abs(r - 1) < 0.02) return '1:1';
    if (Math.abs(r - 4 / 5) < 0.02) return '4:5';
    return w + ' × ' + h + ' px';
  }

  function Player(item, opts) {
    opts = opts || {};
    var self = this;
    var src = item.pasta + '/' + item.id + '.mp4';
    var capa = item.pasta + '/' + item.id + '-capa.jpg';
    var nome = opts.rotulo || 'vídeo';
    var v = el('video', { playsinline: true, preload: 'none', poster: capa, 'aria-label': nome, tabindex: '-1' });
    v.setAttribute('webkit-playsinline', '');
    if (item.loop) v.loop = true;
    var big = el('button', { class: 'pl__big', type: 'button', 'aria-label': 'Reproduzir ' + nome });
    var spin = el('span', { class: 'pl__spin', 'aria-hidden': 'true' });
    var retry = el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: 'Tentar novamente' });
    var msg = el('div', { class: 'pl__msg', role: 'alert' }, [el('p', { text: 'Não foi possível carregar este vídeo.' }), retry]);
    var bPlay = el('button', { class: 'pl__b', type: 'button', 'aria-label': 'Reproduzir', html: IC.play });
    var tempo = el('span', { class: 'pl__t', text: '0:00 / ' + M.tempo(item.duracao) });
    var seek = el('input', { class: 'pl__seek', type: 'range', min: 0, max: 1000, value: 0, step: 1, 'aria-label': 'Posição do vídeo' });
    var bSom = el('button', { class: 'pl__b', type: 'button', 'aria-label': 'Desativar som', html: IC.som });
    var bTela = el('button', { class: 'pl__b', type: 'button', 'aria-label': 'Tela cheia', html: IC.tela });
    if (item.audio === false) { v.muted = true; bSom.disabled = true; bSom.innerHTML = IC.mudo; bSom.setAttribute('aria-label', 'Sem áudio'); bSom.style.opacity = .35; }
    var box = el('div', { class: 'pl__box' }, [v, big, spin, msg]);
    var bar = el('div', { class: 'pl__bar' }, [bPlay, tempo, seek, bSom, bTela]);
    var root = el('div', { class: 'pl', style: '--r:' + item.w + '/' + item.h }, [box, bar]);
    this.el = root; this.video = v; this.item = item;
    todos.add(this);

    function carregar() { if (!v.getAttribute('src')) { v.src = src; v.preload = 'auto'; } }
    function tocar() {
      carregar();
      root.classList.remove('is-err');
      var p = v.play();
      if (p && p.catch) p.catch(function (e) { if (e && e.name !== 'AbortError') root.classList.remove('is-wait'); });
    }
    this.tocar = tocar;
    this.pausar = function () { if (!v.paused) v.pause(); };
    function alternar() { v.paused || v.ended ? tocar() : v.pause(); }

    big.addEventListener('click', tocar);
    bPlay.addEventListener('click', alternar);
    v.addEventListener('click', alternar);
    retry.addEventListener('click', function () { v.removeAttribute('src'); v.load(); tocar(); });
    v.addEventListener('play', function () {
      todos.forEach(function (o) { if (o !== self) o.pausar(); });
      root.classList.add('is-started');
      bPlay.innerHTML = IC.pause; bPlay.setAttribute('aria-label', 'Pausar');
    });
    v.addEventListener('pause', function () { bPlay.innerHTML = IC.play; bPlay.setAttribute('aria-label', 'Reproduzir'); });
    v.addEventListener('waiting', function () { root.classList.add('is-wait'); });
    v.addEventListener('playing', function () { root.classList.remove('is-wait'); });
    v.addEventListener('canplay', function () { root.classList.remove('is-wait'); });
    v.addEventListener('error', function () { if (v.getAttribute('src')) { root.classList.add('is-err'); root.classList.remove('is-wait'); } });
    v.addEventListener('timeupdate', function () {
      var d = v.duration || item.duracao || 1;
      var p = v.currentTime / d;
      if (!seek.__arrastando) { seek.value = Math.round(p * 1000); seek.style.setProperty('--p', (p * 100).toFixed(2) + '%'); }
      tempo.textContent = M.tempo(v.currentTime) + ' / ' + M.tempo(d);
    });
    seek.addEventListener('input', function () {
      seek.__arrastando = true;
      seek.style.setProperty('--p', (seek.value / 10) + '%');
      carregar();
      var d = v.duration || item.duracao;
      if (d) v.currentTime = seek.value / 1000 * d;
    });
    seek.addEventListener('change', function () { seek.__arrastando = false; });
    bSom.addEventListener('click', function () {
      v.muted = !v.muted;
      bSom.innerHTML = v.muted ? IC.mudo : IC.som;
      bSom.setAttribute('aria-label', v.muted ? 'Ativar som' : 'Desativar som');
    });
    bTela.addEventListener('click', function () {
      var fs = document.fullscreenElement || document.webkitFullscreenElement;
      if (fs) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      if (root.requestFullscreen) root.requestFullscreen().catch(function () {});
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      else if (v.webkitEnterFullscreen) { carregar(); v.webkitEnterFullscreen(); }
    });
    root.addEventListener('keydown', function (e) {
      if (e.target === seek) return;
      if (e.key === 'k' || (e.key === ' ' && e.target === v)) { e.preventDefault(); alternar(); }
      if (e.key === 'm') bSom.click();
      if (e.key === 'f') bTela.click();
    });
  }
  Player.prototype.destruir = function () {
    this.pausar(); this.video.removeAttribute('src'); this.video.load(); todos.delete(this);
  };
  Player.pausarTodos = function () { todos.forEach(function (o) { o.pausar(); }); };
  window.TCPlayer = Player;

  /* ---------------- VITRINE ---------------- */
  function Vitrine(host, tipo) {
    var itens = (window.TC[tipo] || []).slice();
    var rot = tipo === 'motions' ? 'Motion' : 'Vídeo';
    this.host = host; this.tipo = tipo;
    var wrap = el('div', { class: 'sc wrap' });
    host.appendChild(wrap);

    if (!itens.length) {
      wrap.appendChild(el('div', { class: 'sc__empty', 'data-reveal': 'text' }, [
        el('p', { class: 'lead', text: 'Em breve.' }),
        el('p', { text: 'Os motions produzidos para eventos serão publicados aqui, organizados por evento.' })
      ]));
      this.vazio = true;
      return;
    }

    // agrupa por evento, preservando a ordem de cadastro
    var grupos = [], idx = {};
    itens.forEach(function (it) {
      if (!(it.evento in idx)) { idx[it.evento] = grupos.length; grupos.push({ slug: it.evento, itens: [] }); }
      grupos[idx[it.evento]].itens.push(it);
    });
    this.grupos = grupos;

    var tabs = el('div', { class: 'sc__evs', role: 'tablist', 'aria-label': 'Eventos' });
    var stage = el('div', { class: 'sc__stage', id: host.id + '-painel', role: 'tabpanel' });
    var nm = el('h3', { class: 'sc__nm' });
    var cp = el('p', { class: 'sc__cp' });
    var pos = el('p', { class: 'sc__pos mono', 'aria-live': 'polite' });
    var thumbs = el('div', { class: 'sc__thumbs', role: 'list', 'aria-label': rot + 's do evento' });
    var meta = el('div', { class: 'sc__meta' }, [nm, cp, pos]);
    wrap.appendChild(tabs);
    wrap.appendChild(el('div', { class: 'sc__main', 'data-reveal': 'soft' }, [stage, meta, thumbs]));

    var self = this, atual = null, gAtual = -1;

    grupos.forEach(function (g, gi) {
      var b = el('button', {
        class: 'sc__ev', type: 'button', role: 'tab', id: host.id + '-tab-' + gi, 'aria-controls': stage.id, 'aria-selected': 'false', tabindex: '-1'
      }, [M.nomeEvento(g.slug), el('small', { text: String(g.itens.length).padStart(2, '0') })]);
      b.addEventListener('click', function () { self.evento(gi); });
      b.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        e.preventDefault();
        var k = (gi + n + grupos.length) % grupos.length;
        tabs.children[k].focus(); self.evento(k);
      });
      tabs.appendChild(b);
    });

    this.evento = function (gi, vi, tocar) {
      if (gi === gAtual && vi == null) return;
      var trocouEvento = gi !== gAtual;
      gAtual = gi;
      Array.prototype.forEach.call(tabs.children, function (b, k) {
        b.setAttribute('aria-selected', k === gi ? 'true' : 'false');
        b.tabIndex = k === gi ? 0 : -1;
      });
      stage.setAttribute('aria-labelledby', host.id + '-tab-' + gi);
      var g = grupos[gi], ev = window.TC.eventos[g.slug] || {};
      if (trocouEvento) {
        nm.textContent = M.nomeEvento(g.slug);
        cp.textContent = ev.complemento || '';
        cp.hidden = !ev.complemento;
        thumbs.innerHTML = '';
        g.itens.forEach(function (it, k) {
          var t = el('button', { class: 'sc__th', type: 'button', role: 'listitem', style: '--ar:' + it.w + '/' + it.h,
            'aria-label': rot + ' ' + (k + 1) + ' de ' + g.itens.length + ' — ' + M.nomeEvento(g.slug) },
            [el('img', { src: it.pasta + '/' + it.id + '-mini.jpg', alt: '', loading: 'lazy', width: 240, height: Math.round(240 * it.h / it.w) }),
             el('span', { class: 'mono', text: String(k + 1).padStart(2, '0') + ' · ' + M.tempo(it.duracao) })]);
          t.addEventListener('click', function () { self.video(k, true); });
          thumbs.appendChild(t);
        });
      }
      self.video(vi || 0, !!tocar);
    };

    this.video = function (vi, tocar) {
      var g = grupos[gAtual], it = g.itens[vi];
      Array.prototype.forEach.call(thumbs.children, function (t, k) { t.setAttribute('aria-current', k === vi ? 'true' : 'false'); });
      var p = new Player(it, { rotulo: rot + ' ' + (vi + 1) + ' — ' + M.nomeEvento(g.slug) });
      var trocar = function () {
        if (atual) atual.destruir();
        stage.innerHTML = '';
        stage.appendChild(p.el);
        atual = p;
        if (!M.reduz) { stage.classList.remove('is-swap'); void stage.offsetWidth; stage.classList.add('is-swap'); }
        if (tocar) p.tocar();
      };
      trocar();
      var info = rot + ' ' + String(vi + 1).padStart(2, '0') + ' de ' + String(g.itens.length).padStart(2, '0') + ' · ' + M.tempo(it.duracao);
      if (tipo === 'motions') info += ' · ' + formato(it.w, it.h) + (it.loop ? ' · loop' : '');
      pos.textContent = info;
    };

    this.abrir = function (id) {
      for (var gi = 0; gi < grupos.length; gi++) {
        for (var vi = 0; vi < grupos[gi].itens.length; vi++) {
          if (grupos[gi].itens[vi].id === id) { self.evento(gi, vi, false); return true; }
        }
      }
      return false;
    };

    this.evento(0);
  }
  window.TCVitrine = Vitrine;
})();
