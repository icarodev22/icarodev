/*
 * Validação automatizada (Playwright + Chromium).
 *   node scripts/validar.js http://localhost:8080/ <pasta-de-saida> [caminho-axe-core]
 * Verifica: abertura, rolagem, header, menu mobile, galeria, vídeos,
 * transições, apresentação, PDF, CLS/LCP e acessibilidade (axe-core, opcional).
 */
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:8080/';
const OUT = process.argv[3] || 'validacao';
const AXE = process.argv[4];
fs.mkdirSync(OUT, { recursive: true });
const res = [];
const ok = (nome, cond, info) => { res.push({ nome, ok: !!cond, info: info || '' }); console.log((cond ? 'OK   ' : 'FALHA') + ' ' + nome + (info ? ' — ' + info : '')); };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (p, n, o) => p.screenshot(Object.assign({ path: path.join(OUT, n + '.png') }, o || {}));

(async () => {
  const browser = await chromium.launch();

  /* ---------------- DESKTOP ---------------- */
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const erros = [];
  p.on('pageerror', (e) => erros.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  p.on('requestfailed', (r) => { if (!/\.mp4/.test(r.url())) erros.push('requestfailed: ' + r.url()); });
  await p.addInitScript(() => {
    window.__cls = 0; window.__lcp = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true });
  });

  const t0 = Date.now();
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  ok('Abertura: camada LED ativa no primeiro acesso', await p.evaluate(() => document.documentElement.classList.contains('com-abertura')));
  await espera(850); await shot(p, '01-abertura-meio');
  await p.waitForFunction(() => !document.documentElement.classList.contains('com-abertura'), null, { timeout: 4000 });
  const dur = Date.now() - t0;
  ok('Abertura: termina em até ~2 s', dur < 2900, dur + ' ms desde o carregamento');
  ok('Abertura: marcada na sessão', await p.evaluate(() => sessionStorage.getItem('tc-abertura') === '1'));
  await espera(900); await shot(p, '02-hero');

  await p.reload({ waitUntil: 'domcontentloaded' });
  ok('Abertura: não repete na mesma sessão', !(await p.evaluate(() => document.documentElement.classList.contains('com-abertura'))));

  // pular
  const p2 = await ctx.browser().newContext({ viewport: { width: 1280, height: 800 } }).then((c) => c.newPage());
  await p2.goto(BASE, { waitUntil: 'domcontentloaded' }); await espera(300);
  await p2.click('.intro__skip');
  await espera(400);
  ok('Abertura: botão "Pular" encerra', !(await p2.evaluate(() => document.documentElement.classList.contains('com-abertura'))));
  await p2.context().close();

  // header
  await p.evaluate(() => window.scrollTo(0, 900)); await espera(500);
  ok('Header: fica translúcido e reduzido na rolagem', await p.evaluate(() => document.getElementById('hd').classList.contains('is-solid')));
  await p.evaluate(() => window.scrollTo(0, 1400)); await espera(400);
  ok('Header: oculta ao rolar para baixo', await p.evaluate(() => document.getElementById('hd').classList.contains('is-hidden')));
  await p.mouse.wheel(0, -300); await espera(500);
  ok('Header: reaparece ao rolar para cima', !(await p.evaluate(() => document.getElementById('hd').classList.contains('is-hidden'))));

  // rolagem por todas as seções + revelações
  for (const id of ['historia', 'solucoes', 'producoes', 'videos', 'motions', 'contato']) {
    await p.evaluate((i) => document.getElementById(i).scrollIntoView(), id);
    await espera(900);
    const ativo = await p.evaluate(() => (document.querySelector('.hd__nav a.is-on') || {}).dataset?.nav);
    ok('Navegação: seção ativa = ' + id, ativo === id, 'ativo: ' + ativo);
    await shot(p, '03-secao-' + id);
  }
  // força as revelações restantes e tira página inteira
  await p.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((n) => n.classList.add('is-in')));
  await espera(1200);
  await p.evaluate(() => window.scrollTo(0, 0)); await espera(300);
  await shot(p, '00-pagina-inteira-desktop', { fullPage: true });

  // separação de mídias
  const sep = await p.evaluate(() => ({
    videosNaGaleria: document.querySelectorAll('#producoes video').length,
    fotosNosVideos: document.querySelectorAll('#videos .ph').length,
    bastidoresForaHistoria: [...document.querySelectorAll('video')].filter((v) => /bastidores/.test(v.poster) && !v.closest('#historia')).length,
    capitulos: document.querySelectorAll('.chap').length,
    fotos: document.querySelectorAll('#producoes .ph').length,
  }));
  ok('Separação: nenhuma mídia de vídeo em Produções', sep.videosNaGaleria === 0);
  ok('Separação: nenhuma foto em Vídeos', sep.fotosNosVideos === 0);
  ok('Separação: bastidores só em Nossa História', sep.bastidoresForaHistoria === 0);
  ok('Produções: 3 eventos / 10 fotos', sep.capitulos === 3 && sep.fotos === 10, JSON.stringify(sep));

  // galeria imersiva
  await p.evaluate(() => document.getElementById('producoes').scrollIntoView()); await espera(600);
  await p.click('.chap .ph__btn');
  await espera(700);
  ok('Galeria: visualização imersiva abre', await p.evaluate(() => !document.getElementById('viewer').hidden));
  await shot(p, '04-galeria-imersiva');
  for (let i = 0; i < 4; i++) { await p.keyboard.press('ArrowRight'); await espera(250); }
  const evNome = await p.textContent('#vw-ev');
  ok('Galeria: avança para o próximo evento sem fechar', /Pharmapele/.test(evNome), evNome);
  await p.click('#vw-next-ev'); await espera(800);
  ok('Galeria: botão "Próximo evento"', /Fuiali/.test(await p.textContent('#vw-ev')));
  await espera(300); await shot(p, '05-galeria-outro-evento');
  await p.keyboard.press('Escape'); await espera(500);
  ok('Galeria: fecha com Esc', await p.evaluate(() => document.getElementById('viewer').hidden));

  // vídeos
  await p.evaluate(() => document.getElementById('videos').scrollIntoView()); await espera(700);
  const nTabs = await p.$$eval('#showcase-videos [role=tab]', (t) => t.map((x) => x.textContent));
  ok('Vídeos: seletor de eventos', nTabs.length === 3, nTabs.join(' | '));
  const srcAntes = await p.evaluate(() => document.querySelector('#showcase-videos video').getAttribute('src'));
  ok('Vídeos: arquivo não é baixado antes do play', !srcAntes);
  await p.click('#showcase-videos [role=tab]:nth-child(2)'); await espera(700);
  ok('Vídeos: troca de evento atualiza o player', /Corrida Pink/.test(await p.textContent('#showcase-videos .sc__nm')));
  await p.click('#showcase-videos .pl__big'); await espera(2200);
  const tocando = await p.evaluate(() => { const v = document.querySelector('#showcase-videos video'); return { t: v.currentTime, paused: v.paused, err: v.error && v.error.code }; });
  ok('Vídeos: reprodução inicia', tocando.t > 0.3 && !tocando.paused, JSON.stringify(tocando));
  await shot(p, '06-videos-tocando');
  // play no bastidores pausa o anterior
  await p.evaluate(() => document.getElementById('historia').scrollIntoView()); await espera(500);
  await p.click('.film__play'); await espera(2200);
  const dois = await p.evaluate(() => ({
    vitrine: document.querySelector('#showcase-videos video').paused,
    bast: (document.querySelector('#film video') || {}).paused,
  }));
  ok('Vídeos: iniciar outro pausa o anterior', dois.vitrine === true && dois.bast === false, JSON.stringify(dois));
  await shot(p, '07-bastidores-expandido');
  ok('Motions: estado vazio sem conteúdo inventado', await p.evaluate(() => !!document.querySelector('#motions .sc__empty') && !document.querySelector('#motions video')));

  // link direto
  await p.goto(BASE + '#video/video-01'); await espera(1200);
  ok('Link direto #video/id abre o vídeo certo', /Nome a confirmar/.test(await p.textContent('#showcase-videos .sc__nm')));

  // apresentação
  await p.goto(BASE + '#apresentacao'); await espera(1200);
  ok('Apresentação: abre via #apresentacao', await p.evaluate(() => !document.getElementById('apresentacao-view').hidden));
  const total = await p.evaluate(() => window.TCDeck.total());
  for (let i = 0; i < total; i++) {
    await espera(650);
    await shot(p, '08-slide-' + String(i + 1).padStart(2, '0'));
    await p.keyboard.press('ArrowRight');
  }
  ok('Apresentação: navegação por teclado', (await p.textContent('#pr-n')).startsWith(String(total).padStart(2, '0')), await p.textContent('#pr-n'));
  await p.keyboard.press('Home'); await espera(700);
  ok('Apresentação: Home volta ao início', (await p.textContent('#pr-n')).startsWith('01'));
  await p.keyboard.press('Escape'); await espera(900);
  ok('Apresentação: Esc retorna ao site', await p.evaluate(() => document.getElementById('apresentacao-view').hidden));

  // métricas
  await p.goto(BASE + '?semabertura', { waitUntil: 'load' }); await espera(1500);
  const met = await p.evaluate(() => ({ cls: window.__cls, lcp: Math.round(window.__lcp) }));
  ok('Performance: CLS < 0,1', met.cls < 0.1, 'CLS ' + met.cls.toFixed(4));
  ok('Performance: LCP local < 2,5 s', met.lcp < 2500, 'LCP ' + met.lcp + ' ms');

  // acessibilidade
  if (AXE) {
    await p.addScriptTag({ path: AXE });
    await p.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((n) => n.classList.add('is-in')));
    await espera(1300);
    const ax = await p.evaluate(async () => {
      const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] });
      return r.violations.map((v) => v.id + ' (' + v.impact + ', ' + v.nodes.length + ')' + ' → ' + v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' ; '));
    });
    ok('Acessibilidade: axe-core WCAG 2 A/AA sem violações', ax.length === 0, ax.join(' | '));
  }
  ok('Sem erros de script/console/requisição', erros.length === 0, erros.join(' | '));
  await ctx.close();

  /* ---------------- MOBILE ---------------- */
  const mctx = await browser.newContext(Object.assign({}, devices['iPhone 13']));
  const m = await mctx.newPage();
  const merr = [];
  m.on('pageerror', (e) => merr.push(e.message));
  await m.goto(BASE + '?semabertura'); await espera(1200);
  await shot(m, '10-mobile-hero');
  await m.click('.hd__menu'); await espera(800);
  ok('Mobile: menu em tela cheia abre', await m.evaluate(() => document.getElementById('menu').classList.contains('is-open')));
  ok('Mobile: foco vai para o botão fechar', await m.evaluate(() => document.activeElement.classList.contains('menu__close')));
  await shot(m, '11-mobile-menu');
  await m.click('.menu__list a[href="#producoes"]'); await espera(1200);
  ok('Mobile: menu fecha ao selecionar seção', await m.evaluate(() => !document.getElementById('menu').classList.contains('is-open')));
  await m.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((n) => n.classList.add('is-in'))); await espera(900);
  await shot(m, '12-mobile-producoes');
  const car = await m.evaluate(() => { const g = document.querySelector('.chap__grid'); const s = getComputedStyle(g); return { snap: s.scrollSnapType, ov: s.overflowX, larg: g.scrollWidth > g.clientWidth }; });
  ok('Mobile: carrossel horizontal com scroll-snap', /x/.test(car.snap) && car.larg, JSON.stringify(car));
  ok('Mobile: sem setas sobre as fotos', await m.evaluate(() => !document.querySelector('.chap .arw') || [...document.querySelectorAll('.chap .arw')].every((a) => !a.closest('.chap__grid'))));
  await m.evaluate(() => { const g = document.querySelector('.chap__grid'); g.scrollLeft = g.clientWidth; }); await espera(500);
  ok('Mobile: indicador acompanha o arraste', await m.evaluate(() => document.querySelector('.dots i:nth-child(2)').classList.contains('is-on')));
  await m.evaluate(() => document.getElementById('videos').scrollIntoView()); await espera(700);
  await shot(m, '13-mobile-videos');
  const thumbsH = await m.evaluate(() => getComputedStyle(document.querySelector('#showcase-videos .sc__thumbs')).flexWrap);
  ok('Mobile: miniaturas em linha horizontal', thumbsH === 'nowrap');
  const ovf = await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  ok('Mobile: sem rolagem horizontal da página', ovf);
  await m.evaluate(() => document.getElementById('contato').scrollIntoView()); await espera(800);
  await shot(m, '14-mobile-contato');
  await m.goto(BASE + '?semabertura#apresentacao'); await espera(1300);
  await shot(m, '15-mobile-apresentacao');
  await m.touchscreen.tap(200, 300).catch(() => {});
  ok('Mobile: sem erros de script', merr.length === 0, merr.join(' | '));
  await mctx.close();

  /* ---------------- MOVIMENTO REDUZIDO ---------------- */
  const rctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const r = await rctx.newPage();
  await r.goto(BASE); await espera(400);
  ok('Movimento reduzido: sem abertura', !(await r.evaluate(() => document.documentElement.classList.contains('com-abertura'))));
  ok('Movimento reduzido: conteúdo visível sem esperar animações', await r.evaluate(() => getComputedStyle(document.querySelector('.hero__title .ln > span')).transform === 'none'));
  await rctx.close();

  /* ---------------- SEM JAVASCRIPT ---------------- */
  const nctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
  const n = await nctx.newPage();
  await n.goto(BASE); await espera(400);
  ok('Sem JS: Hero e navegação visíveis', await n.evaluate(() => getComputedStyle(document.querySelector('.hero__title')).opacity === '1' && getComputedStyle(document.querySelector('.intro')).display === 'none'));
  await nctx.close();

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'resultado.json'), JSON.stringify(res, null, 1));
  const f = res.filter((x) => !x.ok).length;
  console.log('\n' + (res.length - f) + '/' + res.length + ' verificações aprovadas');
  process.exit(f ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
