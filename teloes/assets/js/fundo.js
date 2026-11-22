/*
 * 02 · BACKGROUND TECH FLOW
 * Linhas finas (azul/ciano) que ecoam os traços longos da assinatura T&C,
 * sobre a malha discreta de módulos de um painel. Pontos de luz percorrem as
 * linhas como sinal em cabo — não há partículas soltas.
 * Movimento muito lento; a luminosidade acompanha a rolagem.
 * Mobile: menos linhas e 15 fps. Movimento reduzido: um quadro estático.
 */
(function () {
  'use strict';
  var cv = document.getElementById('flow');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var M = window.TCM;
  var W, H, dpr, mobile, curvas, ult = 0, sy = 0, pausado = false, raf = 0;

  function medir() {
    dpr = Math.min(devicePixelRatio || 1, mobile ? 1 : 1.5);
    W = innerWidth; H = innerHeight; mobile = W < 760;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // curvas longas inspiradas nos traços da assinatura (ascendentes, da esquerda p/ direita)
    var base = [
      { y0: 0.92, y1: 0.10, a: 0.10, f: 0.8, ph: 0.0, z: 1.0 },
      { y0: 1.02, y1: 0.32, a: 0.07, f: 1.1, ph: 1.7, z: 0.6 },
      { y0: 0.70, y1: -0.05, a: 0.06, f: 0.6, ph: 3.1, z: 0.8 },
      { y0: 1.10, y1: 0.55, a: 0.05, f: 1.4, ph: 4.4, z: 0.45 },
      { y0: 0.55, y1: 0.02, a: 0.04, f: 0.9, ph: 5.2, z: 0.35 }
    ];
    curvas = mobile ? base.slice(0, 3) : base;
  }

  function ponto(c, u, t, off) {
    var x = -0.08 * W + u * 1.16 * W;
    var y = (c.y0 + (c.y1 - c.y0) * u) * H + Math.sin(u * Math.PI * c.f + c.ph + t * 0.00006) * H * c.a + off * c.z;
    return [x, y];
  }

  function desenhar(t) {
    var maxS = Math.max(1, document.documentElement.scrollHeight - H);
    var p = Math.min(1, sy / maxS);
    var luz = 0.75 + 0.45 * Math.sin(p * Math.PI);  // reage discretamente à rolagem
    ctx.clearRect(0, 0, W, H);

    // malha de módulos (profundidade: desloca devagar com a rolagem)
    if (!mobile) {
      var passo = 120, dx = (t * 0.004) % passo, dy = (-sy * 0.04) % passo;
      ctx.strokeStyle = 'rgba(120,160,230,' + (0.028 * luz).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var x = -passo + dx; x < W + passo; x += passo) { ctx.moveTo(Math.round(x) + .5, 0); ctx.lineTo(Math.round(x) + .5, H); }
      for (var y = dy; y < H + passo; y += passo) { ctx.moveTo(0, Math.round(y) + .5); ctx.lineTo(W, Math.round(y) + .5); }
      ctx.stroke();
    }

    var seg = mobile ? 40 : 70;
    curvas.forEach(function (c, i) {
      var off = -sy * 0.06;
      var g = ctx.createLinearGradient(0, 0, W, 0);
      var al = (0.10 + 0.10 * c.z) * luz;
      g.addColorStop(0, 'rgba(24,70,184,0)');
      g.addColorStop(0.35, 'rgba(42,98,220,' + al.toFixed(3) + ')');
      g.addColorStop(0.75, 'rgba(67,195,236,' + (al * 0.9).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(67,195,236,0)');
      ctx.strokeStyle = g; ctx.lineWidth = c.z > 0.7 ? 1.2 : 0.8;
      ctx.beginPath();
      for (var k = 0; k <= seg; k++) {
        var pt = ponto(c, k / seg, t, off);
        k ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]);
      }
      ctx.stroke();

      // sinal percorrendo a linha (2 por curva, posição determinística)
      for (var s = 0; s < 2; s++) {
        var u = ((t * 0.000035 * (0.6 + c.z * 0.5)) + s * 0.5 + i * 0.17) % 1;
        var q = ponto(c, u, t, off);
        var fade = Math.sin(u * Math.PI);
        var r = 1.2 + c.z * 0.8;
        var rg = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * 5);
        rg.addColorStop(0, 'rgba(170,232,255,' + (0.5 * fade * luz).toFixed(3) + ')');
        rg.addColorStop(0.25, 'rgba(67,195,236,' + (0.12 * fade * luz).toFixed(3) + ')');
        rg.addColorStop(1, 'rgba(67,195,236,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(q[0] - r * 5, q[1] - r * 5, r * 10, r * 10);
      }
    });
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (pausado) return;
    if (t - ult < (mobile || M.leve ? 66 : 33)) return; // 15 / 30 fps
    ult = t;
    desenhar(t);
  }

  medir();
  addEventListener('resize', function () { medir(); desenhar(performance.now()); });
  addEventListener('scroll', function () { sy = scrollY; if (M.reduz) desenhar(0); }, { passive: true });
  document.addEventListener('visibilitychange', function () { pausado = document.hidden; });
  // pausa quando uma visualização em tela cheia cobre o fundo
  window.TCFlow = { pausar: function (v) { pausado = v; } };

  if (M.reduz) desenhar(0); else raf = requestAnimationFrame(loop);
})();
