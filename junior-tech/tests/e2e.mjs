/* =========================================================
   Testes de ponta a ponta · npm test
   Roda contra os builds dist/ (público) e dist-teste/ (sacola).
   Requer: npm run build && npm run build:teste
   ========================================================= */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { CATEGORIAS } from '../dados/catalogo.js';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(require.resolve('playwright', { paths: ['/opt/node-tools/node_modules'] })); }
const { chromium, devices } = pw;

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PUB = 'http://localhost:4181', TST = 'http://localhost:4182';
const WA = '5581981387537';
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('  ✓ ' + msg); } else { fails++; console.log('  ✗ ' + msg); } };

const servers = [
  spawn('node', ['scripts/servidor.mjs', '--port', '4181'], { cwd: ROOT, stdio: 'ignore' }),
  spawn('node', ['scripts/servidor.mjs', '--teste', '--port', '4182'], { cwd: ROOT, stdio: 'ignore' })
];
await new Promise((r) => setTimeout(r, 700));

const VIEWPORTS = {
  'desktop 1440': { viewport: { width: 1440, height: 900 } },
  'notebook 1280': { viewport: { width: 1280, height: 720 } },
  'tablet (iPad Mini)': devices['iPad Mini'],
  'Android intermediário (Pixel 7)': devices['Pixel 7'],
  'Android de entrada (360×640)': { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['Galaxy S9+'].userAgent },
  'iPhone 13 (WebKit engine não disponível: Chromium emulado)': devices['iPhone 13']
};

async function fileTexts(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await fileTexts(f));
    else if (/\.(html|js|css|json|xml|txt|webmanifest)$/.test(e.name)) out.push([f, await readFile(f, 'utf8')]);
  }
  return out;
}

const browser = await chromium.launch();
try {
  /* ---------- 1. conteúdo público ---------- */
  console.log('\n1. Conteúdo do build público');
  const pub = await fileTexts(path.join(ROOT, 'dist'));
  const src = [...await fileTexts(path.join(ROOT, 'dados')), ...await fileTexts(path.join(ROOT, 'src'))];
  ok(![...pub, ...src].some(([, t]) => /boulevard/i.test(t)), 'nenhuma referência à Galeria Boulevard (build, dados e código)');
  ok(!pub.some(([, t]) => /\[TESTE\]|teste-carregador/.test(t)), 'nenhum produto de teste no build público');
  ok(!pub.some(([, t]) => /celulares/i.test(t.replace(/para celular/gi, ''))), 'nenhuma categoria de celulares');
  const sitemap = pub.find(([f]) => f.endsWith('sitemap.xml'))[1];
  ok(Object.keys(CATEGORIAS).every((c) => sitemap.includes(`/${c}/`)), 'sitemap com todas as categorias');

  /* ---------- 2. páginas em vários tamanhos ---------- */
  console.log('\n2. Páginas, responsividade e console');
  for (const [nome, dev] of Object.entries(VIEWPORTS)) {
    const ctx = await browser.newContext(dev);
    const p = await ctx.newPage();
    const errs = [];
    p.on('console', (m) => { if (m.type() === 'error' && !p.url().includes('/nao-existe')) errs.push(m.text()); });
    p.on('pageerror', (e) => errs.push(e.message));
    for (const url of ['/', '/carregadores/', '/outros/', '/nao-existe']) {
      await p.goto(PUB + url, { waitUntil: 'networkidle' });
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 1) ok(false, `${nome} ${url}: rolagem horizontal de ${over}px`);
    }
    // nada flutuante cobre o fim da página
    await p.goto(PUB + '/', { waitUntil: 'networkidle' });
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(500);
    const cover = await p.evaluate(() => {
      const ft = document.querySelector('.ftr-bottom').getBoundingClientRect();
      const tb = document.querySelector('.tabbar');
      const t = tb && getComputedStyle(tb).display !== 'none' ? tb.getBoundingClientRect().top : innerHeight;
      return ft.bottom - t;
    });
    ok(cover <= 0, `${nome}: rodapé termina acima da navegação fixa (${Math.round(cover)}px)`);
    ok(!errs.length, `${nome}: sem erros de console${errs.length ? ' → ' + errs.join(' | ') : ''}`);
    await ctx.close();
  }

  /* ---------- 3. categorias: banner, título e "em breve" ---------- */
  console.log('\n3. Categorias');
  for (const [dev, label] of [[VIEWPORTS['desktop 1440'], 'desktop'], [devices['Pixel 7'], 'celular']]) {
    const ctx = await browser.newContext(dev);
    const p = await ctx.newPage();
    for (const [id, c] of Object.entries(CATEGORIAS)) {
      const reqs = [];
      p.on('request', (r) => reqs.push(r.url()));
      await p.goto(`${PUB}/${id}/`, { waitUntil: 'load' });
      const info = await p.evaluate(() => {
        const img = document.querySelector('.cat-banner img');
        const a = document.querySelector('.soon a[href*="wa.me"]');
        return { h1: document.querySelector('h1').textContent, img: img ? img.complete && img.naturalWidth : null, soon: !!document.querySelector('.soon'), wa: a && a.href, btn: a && a.textContent.trim() };
      });
      const msg = info.wa ? decodeURIComponent(info.wa.split('text=')[1]) : '';
      const others = Object.values(CATEGORIAS).filter((o) => o.banner && o.banner !== c.banner).map((o) => o.banner);
      const loadedOthers = reqs.filter((u) => others.some((b) => new RegExp(`/b/${b}-\\d+\\.`).test(u)));
      p.removeAllListeners('request');
      ok(info.h1 === c.titulo && (c.banner ? info.img > 0 : true) && info.soon && info.btn === 'Consultar disponibilidade' &&
        info.wa.includes(`wa.me/${WA}`) && msg.includes(`categoria de ${c.wa} da Júnior Tech`) && !loadedOthers.length,
        `${label} /${id}/: banner, título "${c.titulo}", aviso e WhatsApp corretos; só o próprio banner carregado`);
    }
    await ctx.close();
  }

  /* ---------- 4. abertura: só o primeiro banner na carga ---------- */
  console.log('\n4. Abertura');
  {
    const ctx = await browser.newContext(VIEWPORTS['desktop 1440']);
    const p = await ctx.newPage();
    const reqs = [];
    p.on('request', (r) => reqs.push(r.url()));
    await p.goto(PUB + '/', { waitUntil: 'load' });
    const bigBanners = reqs.filter((u) => /\/b\/[a-z-]+-(800|1280|2000)\.(avif|webp)/.test(u));
    ok(bigBanners.length === 1 && /carregadores/.test(bigBanners[0]), `na carga, só o banner de carregadores (${bigBanners.length} pedido)`);
    await p.click('[data-step="1"]');
    await p.waitForTimeout(900);
    ok(await p.evaluate(() => document.querySelector('.slide.is-active .slide-title').textContent === 'Capinhas'), 'seta avança para Capinhas');
    ok(await p.evaluate(() => { const i = document.querySelector('.slide.is-active img'); return i.complete && i.naturalWidth > 0; }), 'segundo banner carregado sob demanda');
    await p.goto(PUB + '/', { waitUntil: 'load' });
    await p.keyboard.press('Tab');
    ok(await p.evaluate(() => document.activeElement.classList.contains('skip')), 'primeiro Tab foca "Pular para o conteúdo"');
    await ctx.close();
  }

  /* ---------- 5. busca ---------- */
  console.log('\n5. Busca');
  {
    const ctx = await browser.newContext(VIEWPORTS['desktop 1440']);
    const p = await ctx.newPage();
    await p.goto(PUB + '/', { waitUntil: 'networkidle' });
    await p.fill('#q', 'fone');
    await p.waitForTimeout(250);
    ok(await p.isVisible('#sugg >> text=Fones de ouvido'), 'sugestão "Fones de ouvido" a partir do catálogo');
    await p.keyboard.press('ArrowDown');
    ok((await p.getAttribute('#q', 'aria-activedescendant')) !== null, 'navegação por setas nas sugestões');
    await p.keyboard.press('ArrowUp');
    await p.keyboard.press('ArrowUp');
    await p.evaluate(() => { const q = document.getElementById('q'); q.removeAttribute('aria-activedescendant'); });
    await p.fill('#q', 'fone');
    await p.waitForTimeout(150);
    await p.locator('#searchForm').evaluate((f) => f.requestSubmit());
    await p.waitForTimeout(500);
    ok(await p.isVisible('text=Nenhum produto encontrado para “fone”.'), 'resultado vazio explica e oferece WhatsApp');
    ok(new URL(p.url()).searchParams.get('q') === 'fone', 'busca reflete na URL (?q=)');
    await ctx.close();
    const m = await browser.newContext(devices['Pixel 7']);
    const mp = await m.newPage();
    await mp.goto(PUB + '/carregadores/', { waitUntil: 'networkidle' });
    await mp.click('.tabbar [data-open-search]');
    await mp.waitForTimeout(400);
    ok(await mp.evaluate(() => document.activeElement.id === 'q2'), 'celular: "Buscar" abre a busca com foco no campo');
    await mp.fill('#q2', 'perf');
    await mp.waitForTimeout(250);
    await mp.click('#sugg2 >> text=Perfumes');
    await mp.waitForURL('**/perfumes/');
    ok(true, 'celular: sugestão leva à categoria Perfumes');
    await mp.click('.tabbar [data-open-cats]');
    await mp.waitForTimeout(500);
    ok(await mp.isVisible('#catPanel >> text=Smartwatches'), 'celular: "Categorias" abre a folha de categorias');
    await mp.keyboard.press('Escape');
    await m.close();
  }

  /* ---------- 6. sacola (build de teste) ---------- */
  console.log('\n6. Sacola e WhatsApp (dados de teste)');
  {
    const ctx = await browser.newContext(VIEWPORTS['desktop 1440']);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(TST + '/carregadores/', { waitUntil: 'networkidle' });
    await p.click('.hdr-bag');
    await p.waitForTimeout(400);
    ok(await p.isVisible('text=Sua sacola está vazia'), 'sacola vazia com estado próprio');
    ok((await p.getAttribute('#cartSend', 'aria-disabled')) === 'true' && !(await p.getAttribute('#cartSend', 'href')), 'sacola vazia não pode ser finalizada');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.activeElement.classList.contains('hdr-bag')), 'Esc fecha e devolve o foco ao botão');
    ok(await p.isDisabled('.pc[data-id="teste-indisponivel"] .pc-add'), 'produto indisponível não pode ser adicionado');
    await p.click('[data-add="teste-carregador"]');
    await p.click('[data-add="teste-cabo"]');
    await p.goto(TST + '/capinhas/?produto=teste-capinha', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    ok(await p.isDisabled('input[name=qvOpt][value="Rosa"]'), 'variação indisponível bloqueada');
    await p.check('input[name=qvOpt][value="Laranja"]', { force: true });
    ok((await p.textContent('#qvPrice')).includes('34,90'), 'preço muda com a variação');
    await p.click('[data-qvq="1"]');
    await p.click('[data-qvq="1"]');
    await p.click('#qvAdd');
    await p.reload({ waitUntil: 'networkidle' });
    await p.keyboard.press('Escape');
    ok((await p.textContent('.hdr-bag [data-count]')) === '5', 'sacola persiste após recarregar (5 itens)');
    await p.click('.hdr-bag');
    await p.waitForTimeout(400);
    await p.click('[data-dq="-1"][data-key="teste-capinha|Laranja"]');
    await p.click('[data-rm="teste-cabo|"]');
    await p.waitForTimeout(200);
    const sum = await p.textContent('#cartSum');
    ok(/Total de itens\s*3/.test(sum) && sum.includes('119,70'), 'quantidade, remoção e total (R$ 119,70) corretos');
    const href = await p.getAttribute('#cartSend', 'href');
    ok(href.startsWith(`https://wa.me/${WA}?text=`), 'finaliza no WhatsApp oficial');
    const msg = decodeURIComponent(href.split('text=')[1]);
    const esperado = ['Olá, Júnior Tech! Gostaria de realizar um pedido.', '*MEU PEDIDO*', '01 — [TESTE] Carregador USB-C', 'Modelo: TST-20',
      'Quantidade: 1', 'Valor unitário: R$ 49,90', 'Subtotal: R$ 49,90', '————————————', '02 — [TESTE] Capinha', 'Variação: Cor: Laranja',
      'Quantidade: 2', 'Subtotal: R$ 69,80', '*RESUMO DO PEDIDO*', 'Total de itens: 3', 'Valor total dos produtos: R$ 119,70',
      'Gostaria de confirmar a disponibilidade e combinar a forma de pagamento e retirada ou entrega.'];
    const faltando = esperado.filter((l) => !msg.includes(l));
    if (faltando.length) console.log(msg, '\nFALTANDO:', faltando);
    ok(!faltando.length, 'mensagem única com todos os itens no padrão definido');
    ok(!/Modelo: undefined|null|Variação: \n/.test(msg) && !msg.split('02 —')[1].includes('Modelo:'), 'campos vazios omitidos');
    await p.click('[data-add="teste-fone"]').catch(() => {});
    await p.goto(TST + '/fones/', { waitUntil: 'networkidle' });
    await p.click('[data-add="teste-fone"]');
    await p.click('.hdr-bag');
    await p.waitForTimeout(300);
    const msg2 = decodeURIComponent((await p.getAttribute('#cartSend', 'href')).split('text=')[1]);
    ok(msg2.includes('Valor: a consultar') && msg2.includes('+ itens a consultar'), 'produto sem preço: valor "a consultar" na mensagem');
    await p.click('#cartSend', { modifiers: [] }).catch(() => {});
    await p.waitForTimeout(300);
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem('juniortech-sacola')).itens.length)) === 3, 'abrir o WhatsApp não limpa a sacola');
    ok(!errs.length, 'sem erros de JavaScript no fluxo');
    await ctx.close();
  }

  /* ---------- 7. assistência ---------- */
  console.log('\n7. Orçamento da assistência');
  {
    const ctx = await browser.newContext(devices['Pixel 7']);
    const p = await ctx.newPage();
    await p.goto(PUB + '/#assistencia', { waitUntil: 'networkidle' });
    await p.evaluate(() => { window.__open = []; window.open = (u) => { window.__open.push(u); }; });
    await p.check('input[name=aparelho][value=notebook]', { force: true });
    ok((await p.$$eval('#svcServico option', (o) => o.map((x) => x.textContent))).includes('Upgrade de memória e SSD'), 'serviços mudam conforme o aparelho');
    await p.fill('input[name=modelo]', 'Modelo X');
    await p.fill('textarea[name=problema]', 'Não liga');
    await p.click('#svcForm button[type=submit]');
    const u = await p.evaluate(() => window.__open[0]);
    const m = decodeURIComponent(u.split('text=')[1]);
    ok(u.includes(WA) && m.includes('Aparelho: Notebook') && m.includes('Marca e modelo: Modelo X') && m.includes('Problema: Não liga'), 'mensagem de orçamento completa');
    await ctx.close();
  }
} finally {
  await browser.close();
  servers.forEach((s) => s.kill());
}
console.log(`\n${passes} aprovados, ${fails} falhas`);
process.exit(fails ? 1 : 0);
