/*
 * 01 · LED REVEAL — abertura institucional (máx. 2 s, 1x por sessão)
 * Módulos de uma parede de LED acendem por regiões, formam uma composição
 * abstrata, a assinatura T&C aparece e os módulos se abrem revelando o Hero.
 * Se qualquer coisa falhar, o CSS remove a camada sozinho em 3,2 s.
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var fim = function () { document.dispatchEvent(new CustomEvent('tc:abertura-fim')); };
  if (!html.classList.contains('com-abertura')) { window.TC_ABERTURA = false; return; }
  window.TC_ABERTURA = true;

  var box = document.getElementById('intro');
  var cv = box && box.querySelector('canvas');
  var logo = box && box.querySelector('.intro__logo');
  var ctx = cv && cv.getContext && cv.getContext('2d');
  var encerrado = false;

  function encerrar(rapido) {
    if (encerrado) return;
    encerrado = true;
    try { sessionStorage.setItem('tc-abertura', '1'); } catch (e) {}
    var concluir = function () { html.classList.remove('com-abertura'); box.style.display = 'none'; fim(); };
    if (rapido && box.animate) {
      box.classList.add('is-out');
      box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' }).onfinish = concluir;
    } else concluir();
  }

  if (!ctx) { encerrar(); return; }

  box.querySelector('.intro__skip').addEventListener('click', function () { encerrar(true); });
  addEventListener('keydown', function k(e) { if (e.key === 'Escape') { removeEventListener('keydown', k); encerrar(true); } });

  var dpr = Math.min(devicePixelRatio || 1, 1.5);
  var W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  ctx.scale(dpr, dpr);

  var mobile = W < 760;
  var cell = Math.max(mobile ? 16 : 14, Math.round(Math.min(W, H) / (mobile ? 22 : 30)));
  var gap = Math.max(2, Math.round(cell * 0.16));
  var cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
  var ox = (W - cols * cell) / 2, oy = (H - rows * cell) / 2;
  var cx = W / 2, cy = H / 2, maxD = Math.hypot(cx, cy);

  // hash determinístico (sem aleatoriedade entre acessos)
  function h(i, j) { var n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); }
  function band(x, y, ax, ay, bx, by, w) {
    var dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    var t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
    var px = ax + t * dx - x, py = ay + t * dy - y;
    return { v: Math.exp(-(px * px + py * py) / (2 * w * w)), t: t };
  }

  var cells = [];
  for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
    var x = ox + i * cell + cell / 2, y = oy + j * cell + cell / 2;
    var nx = x / W, ny = y / H;
    // três faixas diagonais e uma horizontal: composição abstrata de painel
    var b1 = band(nx, ny, -0.05, 0.95, 0.62, 0.18, 0.075);
    var b2 = band(nx, ny, 0.40, 1.05, 1.05, 0.42, 0.06);
    var b3 = band(nx, ny, 0.70, 0.08, 1.05, 0.02, 0.05);
    var b4 = band(nx, ny, 0.05, 0.62, 0.30, 0.62, 0.035);
    var best = [b1, b2, b3, b4].reduce(function (a, b, k) { return b.v > a.v ? { v: b.v, t: b.t, k: k } : a; }, { v: 0, t: 0, k: 0 });
    var r = h(i, j);
    var I = best.v > 0.18 ? best.v * (0.55 + r * 0.45) : (r > 0.985 ? 0.25 : 0);
    var d = Math.hypot(x - cx, y - cy) / maxD;
    cells.push({
      x: x, y: y, I: I, cyan: best.k === 1 || best.k === 3 ? 0.8 : 0.25 + r * 0.3,
      on: 160 + best.t * 520 + r * 160,
      dim: Math.max(0, 1 - Math.hypot((x - cx) / (W * 0.28), (y - cy) / (H * 0.24))),
      off: 1240 + d * 460 + r * 60
    });
  }

  var t0 = performance.now();
  box.style.background = 'transparent';
  if (logo.animate) {
    logo.animate([
      { opacity: 0, transform: 'translate(-50%,-50%) scale(.985)' },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.3 },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.68 },
      { opacity: 0, transform: 'translate(-50%,-50%) scale(1.035)' }
    ], { duration: 1150, delay: 760, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both' });
  } else logo.style.opacity = 1;

  var navy = [4, 9, 20], blue = [24, 70, 184], cyan = [67, 195, 236];
  function frame(now) {
    if (encerrado) return;
    var t = now - t0;
    // fundo: azul-marinho que se abre no fim
    var bgA = t < 1350 ? 1 : Math.max(0, 1 - (t - 1350) / 600);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(' + navy + ',' + bgA + ')';
    ctx.fillRect(0, 0, W, H);

    for (var k = 0; k < cells.length; k++) {
      var c = cells[k];
      var s = cell - gap, a;
      if (t < c.off) {
        a = c.I * Math.min(1, Math.max(0, (t - c.on) / 220));
        if (t > 760) a *= 1 - c.dim * 0.8 * Math.min(1, (t - 760) / 300); // abre espaço para a logo
        a = Math.max(a, 0.045 * bgA);                                     // módulo apagado (grade visível)
      } else {
        var p = Math.min(1, (t - c.off) / 300);
        a = (Math.max(c.I * (1 - c.dim * 0.8), 0.045)) * (1 - p) * bgA;
        s = (cell - gap) * (1 + p * 0.9);                                  // módulos se expandem ao abrir
      }
      if (a <= 0.004) continue;
      var m = c.cyan;
      ctx.fillStyle = 'rgba(' + Math.round(blue[0] + (cyan[0] - blue[0]) * m) + ',' + Math.round(blue[1] + (cyan[1] - blue[1]) * m) + ',' + Math.round(blue[2] + (cyan[2] - blue[2]) * m) + ',' + a.toFixed(3) + ')';
      ctx.fillRect(c.x - s / 2, c.y - s / 2, s, s);
    }
    if (t < 2000) requestAnimationFrame(frame); else encerrar();
  }
  requestAnimationFrame(frame);
  // salvaguarda caso requestAnimationFrame seja suspenso (aba em segundo plano)
  setTimeout(function () { encerrar(); }, 2600);
})();
