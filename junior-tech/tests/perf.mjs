/* =========================================================
   Performance · npm run perf   (requer npm run build e npm run build:demo)
   Mede o build de produção (início e categoria) e o demonstrativo
   (catálogo com produtos e página de produto) em Chromium com limitação de CPU e rede
   (simulação via DevTools Protocol; não substitui aparelho físico).
   ========================================================= */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(require.resolve('playwright', { paths: ['/opt/node-tools/node_modules'] })); }
const { chromium, devices } = pw;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASES = { publico: 'http://localhost:4184', demo: 'http://localhost:4185' };
const RUNS = Number(process.env.RUNS || 3);

const NET = {
  '3G': { latency: 300, downloadThroughput: (700 * 1024) / 8, uploadThroughput: (400 * 1024) / 8 },
  '4G lento': { latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 },
  '4G': { latency: 40, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 }
};
const PERFIS = [
  { nome: 'Computador modesto', ctx: { viewport: { width: 1366, height: 768 } }, cpu: 4, net: '4G lento' },
  { nome: 'Notebook convencional', ctx: { viewport: { width: 1440, height: 900 } }, cpu: 1, net: '4G' },
  { nome: 'Android intermediário', ctx: devices['Pixel 7'], cpu: 4, net: '4G lento' },
  { nome: 'Android de entrada', ctx: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['Galaxy S9+'].userAgent }, cpu: 6, net: '3G' }
];
const PAGINAS = [['publico', '/'], ['publico', '/carregadores/'], ['demo', '/capinhas/'], ['demo', '/produto/caixa-de-som-bluetooth-portatil/']];

const servers = [spawn('node', ['scripts/servidor.mjs', '--port', '4184'], { cwd: ROOT, stdio: 'ignore' }),
  spawn('node', ['scripts/servidor.mjs', '--demo', '--port', '4185'], { cwd: ROOT, stdio: 'ignore' })];
await new Promise((r) => setTimeout(r, 600));
const browser = await chromium.launch();

const OBS = () => {
  window.__m = { lcp: 0, cls: 0, inp: 0, lt: 0, ltn: 0 };
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__m.lcp = e.startTime; window.__m.lcpEl = e.element && (e.element.currentSrc || e.element.tagName); })).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__m.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.interactionId) window.__m.inp = Math.max(window.__m.inp, e.duration); })).observe({ type: 'event', durationThreshold: 16, buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__m.lt += Math.max(0, e.duration - 50); window.__m.ltn++; })).observe({ type: 'longtask', buffered: true });
};

async function medir(perfil, [modo, url]) {
  const BASE = BASES[modo];
  const ctx = await browser.newContext(perfil.ctx);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, ...NET[perfil.net] });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: perfil.cpu });
  let bytes = 0, js = 0;
  const tipos = {};
  cdp.on('Network.responseReceived', (e) => { tipos[e.requestId] = e.type; });
  cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; if (tipos[e.requestId] === 'Script') js += e.encodedDataLength; });
  await p.addInitScript(OBS);
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const t0 = Date.now();
  await p.goto(BASE + url, { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await p.waitForTimeout(1500);
  const fcp = await p.evaluate(() => (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0);
  const bytesLoad = bytes;
  // interações típicas (INP aproximado pelo Event Timing)
  const mobile = !!perfil.ctx.isMobile;
  if (url === '/') { await p.click('[data-step="1"]', { force: true }).catch(() => {}); await p.waitForTimeout(500); }
  await p.click(mobile ? '.tabbar [data-open-cats]' : '#catBtn'); await p.waitForTimeout(600);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.click(mobile ? '.tabbar [data-open-cart]' : '.hdr-bag'); await p.waitForTimeout(600);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  if (mobile) { await p.click('.tabbar [data-open-search]'); await p.waitForTimeout(500); await p.keyboard.type('carreg', { delay: 60 }); }
  else { await p.click('#q'); await p.keyboard.type('carreg', { delay: 60 }); }
  await p.waitForTimeout(600);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // rolagem rápida: mede quadros acima de 50 ms durante a rolagem
  const scroll = await p.evaluate(async () => {
    const frames = [];
    let last = performance.now(), run = true;
    const loop = (t) => { frames.push(t - last); last = t; if (run) requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    const H = document.body.scrollHeight;
    for (let i = 0; i < 3; i++) {
      for (let y = 0; y < H; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 16)); }
      for (let y = H; y > 0; y -= 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 16)); }
    }
    run = false;
    frames.shift();
    const longos = frames.filter((f) => f > 50).length;
    return { quadros: frames.length, longos, pior: Math.round(Math.max(...frames)) };
  });
  const m = await p.evaluate(() => ({ ...window.__m, heap: performance.memory ? performance.memory.usedJSHeapSize : 0 }));
  await ctx.close();
  return { loadMs, fcp, lcp: m.lcp, lcpEl: m.lcpEl, cls: m.cls, inp: m.inp, tbt: m.lt, bytes: bytesLoad, js, heap: m.heap, scroll, errs };
}

const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
const linhas = [];
for (const perfil of PERFIS) {
  for (const pg of PAGINAS) {
    const url = (pg[0] === 'demo' ? 'demo ' : '') + pg[1];
    const rs = [];
    for (let i = 0; i < RUNS; i++) rs.push(await medir(perfil, pg));
    const r = {
      perfil: `${perfil.nome} (CPU ${perfil.cpu}x, ${perfil.net})`, url,
      FCP: Math.round(med(rs.map((x) => x.fcp))), LCP: Math.round(med(rs.map((x) => x.lcp))),
      CLS: med(rs.map((x) => x.cls)).toFixed(3), INP: Math.round(Math.max(...rs.map((x) => x.inp))),
      TBT: Math.round(med(rs.map((x) => x.tbt))), KB: Math.round(med(rs.map((x) => x.bytes)) / 1024),
      JS: (med(rs.map((x) => x.js)) / 1024).toFixed(1), heapMB: (med(rs.map((x) => x.heap)) / 1048576).toFixed(1),
      rolagem: `${med(rs.map((x) => x.scroll.longos))}/${med(rs.map((x) => x.scroll.quadros))} quadros >50ms (pior ${med(rs.map((x) => x.scroll.pior))}ms)`,
      LCPel: rs[0].lcpEl && String(rs[0].lcpEl).replace(/^http:\/\/localhost:\d+/, '').slice(0, 48),
      erros: rs.flatMap((x) => x.errs).length
    };
    linhas.push(r);
    console.log(JSON.stringify(r));
  }
}
await browser.close();
servers.forEach((s) => s.kill());

const metas = (r) => [r.LCP <= 2500 ? 'ok' : 'ACIMA', Number(r.CLS) <= 0.1 ? 'ok' : 'ACIMA', r.INP <= 200 ? 'ok' : 'ACIMA'];
console.log('\n| Perfil | Página | FCP | LCP | CLS | INP* | TBT | Transferência | JS | Heap | Rolagem |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|');
linhas.forEach((r) => {
  const [l, c, i] = metas(r);
  console.log(`| ${r.perfil} | ${r.url} | ${r.FCP} ms | ${r.LCP} ms (${l}) | ${r.CLS} (${c}) | ${r.INP} ms (${i}) | ${r.TBT} ms | ${r.KB} KB | ${r.JS} KB | ${r.heapMB} MB | ${r.rolagem} |`);
});
console.log('\n* INP aproximado: maior duração de interação (Event Timing) em cliques e digitação simulados.');
