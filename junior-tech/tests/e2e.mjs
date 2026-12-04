/* =========================================================
   Testes de ponta a ponta · npm test
   Roda contra os três builds:
     dist/        público (catálogo oficial; hoje vazio → "Em breve")
     dist-demo/   apresentação (produtos demonstrativos, prévia da mensagem)
     dist-teste/  testes (demonstrativos + produtos fictícios, link real do WhatsApp)
   Requer: npm run build && npm run build:demo && npm run build:teste
   Navegador: Chromium (Playwright). Celulares são emulados, não aparelhos físicos.
   ========================================================= */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(require.resolve('playwright', { paths: ['/opt/node-tools/node_modules'] })); }
const { chromium, devices } = pw;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = 'http://localhost:4181', DEM = 'http://localhost:4182', TST = 'http://localhost:4183';
const WA = '5581981387537';
const json = async (f) => JSON.parse(await readFile(path.join(ROOT, f), 'utf8'));
const CATS = (await json('dados/categorias.json')).categorias;
const DEMO_IDS = (await json('dados/produtos.demo.json')).map((p) => p.id);
const TESTE_IDS = (await json('dados/produtos.teste.json')).map((p) => p.id);

let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('  ✓ ' + msg); } else { fails++; console.log('  ✗ ' + msg); } };
const sec = (t) => console.log('\n' + t);

for (const d of ['dist', 'dist-demo', 'dist-teste']) if (!existsSync(path.join(ROOT, d))) { console.error(`Falta ${d}/: rode os três builds antes.`); process.exit(1); }
const servers = [
  spawn('node', ['scripts/servidor.mjs', '--port', '4181'], { cwd: ROOT, stdio: 'ignore' }),
  spawn('node', ['scripts/servidor.mjs', '--demo', '--port', '4182'], { cwd: ROOT, stdio: 'ignore' }),
  spawn('node', ['scripts/servidor.mjs', '--teste', '--port', '4183'], { cwd: ROOT, stdio: 'ignore' })
];
await new Promise((r) => setTimeout(r, 800));

const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = devices['Pixel 7'];
const VIEWPORTS = {
  'desktop 1440': DESK,
  'notebook 1280': { viewport: { width: 1280, height: 720 } },
  'tablet (iPad Mini)': devices['iPad Mini'],
  'Android (Pixel 7)': PHONE,
  'Android de entrada (360×640)': { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['Galaxy S9+'].userAgent },
  'iPhone 13 (perfil emulado no Chromium)': devices['iPhone 13']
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
async function files(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await files(f)); else out.push(f);
  }
  return out;
}
/* página com coleta de erros de console e de pedidos externos */
async function abrir(browser, dev, { aviso = false } = {}) {
  const ctx = await browser.newContext(dev);
  // o aviso de cookies (só no build de teste) fica sobre o conteúdo; aqui ele já vem respondido
  if (!aviso) await ctx.addInitScript(() => { try { localStorage.setItem('juniortech-consentimento', JSON.stringify({ v: 1, cats: { analise: false }, data: '2026-12-01' })); } catch (e) {} });
  const p = await ctx.newPage();
  p.errs = []; p.reqs = [];
  p.on('console', (m) => { if (m.type() === 'error' && !/404|Not Found/.test(m.text())) p.errs.push(`${p.url()} → ${m.text()}`); });
  p.on('pageerror', (e) => p.errs.push(`${p.url()} → ${e.message}`));
  p.on('request', (r) => p.reqs.push(r.url()));
  return { ctx, p };
}
const waMsg = (href) => decodeURIComponent(href.split('text=')[1]);

const browser = await chromium.launch();
try {
  /* ---------- 1. conteúdo dos builds ---------- */
  sec('1. Conteúdo dos builds');
  const pub = await fileTexts(path.join(ROOT, 'dist'));
  const src = [...await fileTexts(path.join(ROOT, 'dados')), ...await fileTexts(path.join(ROOT, 'src'))];
  ok(![...pub, ...src].some(([, t]) => /boulevard/i.test(t)), 'nenhuma referência à unidade encerrada (build, dados e código)');
  ok(!pub.some(([, t]) => [...DEMO_IDS, ...TESTE_IDS].some((id) => t.includes(id)) || /\[TESTE\]/.test(t)), 'nenhum produto demonstrativo ou de teste no build público');
  ok(!existsSync(path.join(ROOT, 'dist/produto')), 'build público sem páginas de produto (catálogo oficial vazio)');
  ok(!(await files(path.join(ROOT, 'dist/assets/products'))).length, 'build público sem fotos de produtos não publicados');
  ok(!pub.some(([, t]) => /celulares/i.test(t.replace(/para celular/gi, ''))), 'nenhuma categoria de celulares');
  ok(!pub.some(([f, t]) => /\.(html|js)$/.test(f) && /Catálogo demonstrativo|Ambiente de teste/.test(t)), 'build público sem selo de demonstração');
  const sitemap = pub.find(([f]) => f.endsWith('sitemap.xml'))[1];
  ok(Object.keys(CATS).every((c) => sitemap.includes(`/${c}/`)) && sitemap.includes('/assistencia-tecnica/'), 'sitemap com todas as categorias e a assistência');
  ok(!/garantia|privacidade|termos|empresa/.test(sitemap), 'políticas em minuta fora do sitemap');
  ok(/Allow: \//.test(pub.find(([f]) => f.endsWith('robots.txt'))[1]), 'robots.txt público permite indexação');
  ok(/Disallow: \//.test(await readFile(path.join(ROOT, 'dist-demo/robots.txt'), 'utf8')) && /noindex/.test(await readFile(path.join(ROOT, 'dist-demo/index.html'), 'utf8')), 'build demonstrativo bloqueado para buscadores');
  const segredo = /(api[_-]?key|secret|token|password|senha)\s*[:=]\s*['"][^'"]{8,}|sk_live_|AKIA[0-9A-Z]{16}|-----BEGIN/i;
  ok(![...pub, ...src].some(([, t]) => segredo.test(t)), 'nenhuma credencial ou chave privada no código e no build');
  ok(!pub.some(([, t]) => /googletagmanager|google-analytics|gtag\(|fbq\(|connect\.facebook|hotjar|clarity\.ms/.test(t)), 'nenhum rastreador de terceiros');
  const vercel = await json('vercel.json');
  const hdrs = Object.fromEntries(vercel.headers.find((h) => h.source === '/(.*)').headers.map((h) => [h.key, h.value]));
  ok(['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy'].every((k) => hdrs[k]), 'cabeçalhos de segurança configurados (CSP, HSTS, nosniff, frame, referrer, permissions)');
  ok(!/'unsafe-inline'/.test(hdrs['Content-Security-Policy'].split('style-src')[0]), 'CSP sem unsafe-inline em scripts');
  for (const slug of ['garantia', 'formas-de-pagamento', 'trocas-e-devolucoes', 'privacidade', 'termos', 'empresa']) {
    const f = path.join(ROOT, 'dist', slug, 'index.html');
    const t = existsSync(f) ? await readFile(f, 'utf8') : '';
    ok(t && /Minuta em validação/.test(t) && /noindex/.test(t), `/${slug}/ publicada como minuta (aviso visível, fora dos buscadores)`);
  }
  const pg = await readFile(path.join(ROOT, 'dist/formas-de-pagamento/index.html'), 'utf8');
  ok(/serão confirmadas pelo nosso atendimento/.test(pg) && !/número do cartão|dados bancários:/i.test(pg.replace(/nunca[^.]*\./gi, '')), 'pagamento: sem modalidade não confirmada e sem pedir dados de cartão');
  const gar = await readFile(path.join(ROOT, 'dist/garantia/index.html'), 'utf8');
  ok(/30 dias/.test(gar) && /90 dias/.test(gar) && !/(6|seis) meses|1 ano de garantia|um ano de garantia/i.test(gar), 'garantia: prazos legais, sem garantia contratual inventada');

  /* ---------- 2. páginas em vários tamanhos ---------- */
  sec('2. Páginas, responsividade e console');
  for (const [nome, dev] of Object.entries(VIEWPORTS)) {
    const { ctx, p } = await abrir(browser, dev);
    const rotas = [[PUB, '/'], [PUB, '/carregadores/'], [PUB, '/outros/'], [PUB, '/assistencia-tecnica/'], [PUB, '/privacidade/'], [PUB, '/empresa/'], [PUB, '/nao-existe/'],
      [DEM, '/'], [DEM, '/capinhas/'], [DEM, '/produto/fone-bluetooth-wireless/'], [TST, '/produto/teste-cabo-usb-c/']];
    const over = [];
    for (const [b, url] of rotas) {
      await p.goto(b + url, { waitUntil: 'networkidle' });
      const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (o > 1) over.push(`${url} (${o}px)`);
    }
    ok(!over.length, `${nome}: sem rolagem horizontal${over.length ? ' → ' + over.join(', ') : ''}`);
    await p.goto(PUB + '/', { waitUntil: 'networkidle' });
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(500);
    const cover = await p.evaluate(() => {
      const ft = document.querySelector('.ftr-bottom').getBoundingClientRect();
      const tb = document.querySelector('.tabbar');
      const t = tb && getComputedStyle(tb).display !== 'none' ? tb.getBoundingClientRect().top : innerHeight;
      return ft.bottom - t;
    });
    ok(cover <= 0, `${nome}: rodapé termina acima da navegação fixa`);
    ok(!p.errs.length, `${nome}: sem erros de console (inclui violações de CSP)${p.errs.length ? ' → ' + p.errs.join(' | ') : ''}`);
    ok(p.reqs.every((u) => u.startsWith('http://localhost') || u.startsWith('data:')), `${nome}: nenhum pedido a terceiros ao navegar`);
    await ctx.close();
  }

  /* ---------- 3. categorias (público): banner, título, "em breve" ---------- */
  sec('3. Categorias no build público');
  for (const [dev, label] of [[DESK, 'desktop'], [PHONE, 'celular']]) {
    const { ctx, p } = await abrir(browser, dev);
    for (const [id, c] of Object.entries(CATS)) {
      await p.goto(`${PUB}/${id}/`, { waitUntil: 'load' });
      const info = await p.evaluate(() => {
        const img = document.querySelector('.cat-banner img');
        const a = document.querySelector('.soon a[href*="wa.me"]');
        return { h1: document.querySelector('h1').textContent, img: img ? img.complete && img.naturalWidth : 0, soon: !!document.querySelector('.soon'), wa: a && a.href, crumbs: !!document.querySelector('.crumbs [aria-current]') };
      });
      ok(info.h1 === c.nome && info.img > 0 && info.soon && info.crumbs && info.wa && info.wa.includes(`wa.me/${WA}`),
        `${label} /${id}/: banner, título "${c.nome}" em HTML, migalhas e "Em breve" com WhatsApp`);
    }
    await p.goto(`${PUB}/assistencia-tecnica/`, { waitUntil: 'load' });
    ok(await p.evaluate(() => { const i = document.querySelector('.cat-banner img'); return !!i && i.complete && i.naturalWidth > 0 && document.querySelector('h1').textContent.length > 0; }), `${label} /assistencia-tecnica/: banner e título`);
    await ctx.close();
  }

  /* ---------- 4. abertura ---------- */
  sec('4. Abertura');
  {
    const { ctx, p } = await abrir(browser, DESK);
    await p.goto(PUB + '/', { waitUntil: 'load' });
    const bigBanners = p.reqs.filter((u) => /\/b\/[a-z-]+-(800|1280|2000)\.(avif|webp)/.test(u));
    ok(bigBanners.length === 1, `na carga, só o primeiro banner grande (${bigBanners.length} pedido)`);
    await p.keyboard.press('Tab');
    ok(await p.evaluate(() => document.activeElement.classList.contains('skip')), 'primeiro Tab foca "Pular para o conteúdo"');
    await ctx.close();
  }

  /* ---------- 5. página do produto ---------- */
  sec('5. Página do produto (demonstrativo)');
  {
    const { ctx, p } = await abrir(browser, DESK);
    const url = DEM + '/produto/fone-bluetooth-wireless/';
    await p.goto(url, { waitUntil: 'networkidle' });
    const info = await p.evaluate(() => ({
      h1: document.querySelector('h1').textContent, price: document.querySelector('#pdPrice').textContent,
      crumbs: [...document.querySelectorAll('.pd-crumbs a, .pd-crumbs [aria-current]')].map((a) => a.textContent.trim()),
      secs: [...document.querySelectorAll('.pd-sec h2')].map((h) => h.textContent),
      img: (() => { const i = document.querySelector('.pd-slide img'); return i.complete && i.naturalWidth; })(),
      demo: !!document.querySelector('.pd-demo'), ld: [...document.querySelectorAll('script[type="application/ld+json"]')].some((s) => s.textContent.includes('"Product"'))
    }));
    ok(info.h1 === 'Fone Bluetooth Wireless' && info.price.includes('99,90'), 'acesso direto pela URL: nome e preço');
    ok(info.crumbs.join('/') === 'Início/Fones de ouvido/Fone Bluetooth Wireless', 'migalhas: Início / categoria / produto');
    ok(info.img > 0, 'foto principal carregada');
    ok(info.secs.includes('Descrição') && info.secs.includes('Características') && !info.secs.includes('Especificações técnicas') && !info.secs.includes('Conteúdo da embalagem'), 'só seções com informação cadastrada');
    ok(info.demo && !info.ld, 'produto marcado como demonstrativo e sem dados estruturados de venda');
    ok(!p.reqs.some((u) => /-1200\.webp/.test(u)), 'foto de 1200 px não carrega na abertura');
    await p.hover('.pd-zoombtn');
    await p.mouse.move(700, 400);
    await p.waitForTimeout(400);
    if (await p.evaluate(() => document.documentElement.classList.contains('lite'))) {
      ok(!p.reqs.some((u) => /-1200\.webp/.test(u)), 'aparelho modesto (modo leve): lupa desligada, nada extra carregado');
    } else {
      ok(p.reqs.some((u) => /fone-bluetooth-wireless-1200\.webp/.test(u)) && await p.evaluate(() => !!document.querySelector('.lens-on .pd-lens')), 'lupa no desktop carrega a foto grande sob demanda');
    }
    await p.click('.pd-zoombtn');
    await p.waitForTimeout(400);
    ok(await p.isVisible('#zoom') && await p.evaluate(() => document.querySelector('#zoomImg').src.endsWith('-1200.webp')), 'clique abre a foto ampliada');
    await p.click('#zoomImg');
    ok(await p.evaluate(() => document.querySelector('#zoomStage').classList.contains('zoomed')), 'clique na foto ampliada aproxima (2×)');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(450);
    ok(await p.isHidden('#zoom'), 'Esc fecha a foto ampliada');
    await p.reload({ waitUntil: 'networkidle' });
    ok((await p.textContent('h1')) === 'Fone Bluetooth Wireless', 'recarregar a página do produto funciona');
    const r404 = await p.goto(DEM + '/produto/nao-existe/', { waitUntil: 'load' });
    ok(r404.status() === 404 && await p.isVisible('h1'), 'produto inexistente: página 404 própria');
    ok(!p.errs.length, 'sem erros de console' + (p.errs.length ? ' → ' + p.errs.join(' | ') : ''));
    await ctx.close();

    const m = await abrir(browser, PHONE);
    await m.p.goto(TST + '/produto/teste-cabo-usb-c/', { waitUntil: 'networkidle' });
    ok(await m.p.isHidden('.pd-thumbs') && await m.p.isVisible('.pd-dots'), 'celular: galeria acima das informações, com indicadores');
    const g = await m.p.evaluate(() => { const g = document.querySelector('.pd-gallery').getBoundingClientRect(), i = document.querySelector('.pd-info').getBoundingClientRect(); return g.bottom <= i.top; });
    ok(g, 'celular: fotos antes do nome e preço');
    await m.p.evaluate(() => { const t = document.querySelector('#pdTrack'); t.scrollTo({ left: t.clientWidth, behavior: 'auto' }); });
    await m.p.waitForTimeout(300);
    ok(await m.p.evaluate(() => document.querySelectorAll('.pd-dots i')[1].classList.contains('on')), 'celular: deslizar troca a foto (rolagem nativa com encaixe)');
    await m.ctx.close();

    const d = await abrir(browser, DESK);
    await d.p.goto(TST + '/produto/teste-cabo-usb-c/', { waitUntil: 'networkidle' });
    await d.p.click('[data-thumb="1"]');
    await d.p.waitForTimeout(500);
    ok(await d.p.evaluate(() => document.querySelector('[data-thumb="1"]').getAttribute('aria-current') === 'true' && document.querySelector('#pdTrack').scrollLeft > 10), 'desktop: miniaturas à esquerda trocam a foto');
    const secs = await d.p.$$eval('.pd-sec h2', (h) => h.map((x) => x.textContent));
    ok(['Especificações técnicas', 'Compatibilidade', 'Conteúdo da embalagem', 'Garantia', 'Trocas e devoluções'].every((s) => secs.includes(s)), 'produto completo: especificações, compatibilidade, embalagem, garantia e trocas');
    ok((await d.p.textContent('#pdPrice')).includes('24,90'), 'preço anterior exibido quando cadastrado');
    await d.ctx.close();
  }

  /* ---------- 6. filtros e ordenação ---------- */
  sec('6. Filtros, contagem e ordenação');
  {
    const { ctx, p } = await abrir(browser, DESK);
    await p.goto(TST + '/carregadores/', { waitUntil: 'networkidle' });
    const n0 = await p.$$eval('#catalogBody .pc', (x) => x.length);
    ok(n0 === 3 && (await p.textContent('#resultCount')).includes('3 produtos'), 'categoria com 3 produtos e contagem');
    ok(await p.isVisible('#filtros') && await p.isHidden('.filters-btn'), 'desktop: filtros em coluna lateral');
    const grupos = await p.$$eval('.fgroup summary', (s) => s.map((x) => x.textContent.trim()));
    ok(await p.evaluate(() => [...document.querySelectorAll('.fgroup')].every((g) => g.querySelectorAll('.fopt').length > 0)) && !grupos.some((g) => /Conexão|Material|Volume/.test(g)), `só filtros com dados (${grupos.join(', ')})`);
    ok(await p.evaluate(() => [...document.querySelectorAll('.fopt .fn')].every((n) => Number(n.textContent) > 0)), 'nenhuma opção vazia');
    await p.click('label.fopt:has(input[data-g="disponibilidade"])');
    await p.waitForTimeout(400);
    ok((await p.$$eval('#catalogBody .pc', (x) => x.length)) === 1 && (await p.textContent('#resultCount')).includes('1 produto'), 'filtro aplicado: contagem dinâmica');
    ok(new URL(p.url()).searchParams.get('disponibilidade') === 'sim', 'filtro refletido na URL');
    ok(await p.isVisible('.ftag') && await p.isVisible('.ftag-clear'), 'filtro ativo visível com "Limpar filtros"');
    await p.reload({ waitUntil: 'networkidle' });
    ok((await p.$$eval('#catalogBody .pc', (x) => x.length)) === 1 && await p.isChecked('input[data-g="disponibilidade"]'), 'filtro mantido ao recarregar');
    await p.click('.ftag-clear');
    await p.waitForTimeout(300);
    ok((await p.$$eval('#catalogBody .pc', (x) => x.length)) === 3 && !new URL(p.url()).search, 'limpar filtros restaura a lista');
    const opts = await p.$$eval('[data-sort] option', (o) => o.map((x) => x.value));
    ok(opts.join() === 'relevancia,menor,maior,az', `ordenações disponíveis: ${opts.join(', ')} ("Novidades" só com datas; "Mais vendidos" ausente)`);
    const nomes = () => p.$$eval('#catalogBody .pc .pc-name', (x) => x.map((n) => n.textContent.trim()));
    await p.selectOption('[data-sort]', 'menor'); await p.waitForTimeout(300);
    ok((await nomes())[0].includes('Cabo'), 'menor preço primeiro');
    await p.selectOption('[data-sort]', 'maior'); await p.waitForTimeout(300);
    ok((await nomes())[0].includes('indisponível') || (await nomes())[0].includes('Indisponível') || (await p.$$eval('#catalogBody .pc', (x) => x[0].dataset.id)) === 'teste-indisponivel', 'maior preço primeiro');
    await p.selectOption('[data-sort]', 'az'); await p.waitForTimeout(300);
    const az = await nomes();
    ok(az.join('|') === [...az].sort((a, b) => a.localeCompare(b, 'pt-BR')).join('|'), 'nome de A a Z');
    ok(new URL(p.url()).searchParams.get('ordem') === 'az', 'ordenação refletida na URL');
    await p.goto(TST + '/capinhas/', { waitUntil: 'networkidle' });
    await p.click('label.fopt:has(input[data-g="cor"][value="Laranja"])');
    await p.waitForTimeout(300);
    ok((await p.$$eval('#catalogBody .pc', (x) => x.map((c) => c.dataset.id))).join() === 'teste-capinha-cores', 'filtro por variação (cor) específico da categoria');
    ok(!p.errs.length, 'sem erros de console' + (p.errs.length ? ' → ' + p.errs.join(' | ') : ''));
    await ctx.close();

    const m = await abrir(browser, PHONE);
    await m.p.goto(TST + '/carregadores/', { waitUntil: 'networkidle' });
    ok(await m.p.isVisible('.filters-btn') && !(await m.p.evaluate(() => document.querySelector('#filtros').classList.contains('open'))), 'celular: botão "Filtros" e painel fechado');
    await m.p.click('.filters-btn');
    await m.p.waitForTimeout(500);
    ok(await m.p.evaluate(() => { const f = document.querySelector('#filtros'); const r = f.getBoundingClientRect(); return f.classList.contains('open') && Math.abs(r.bottom - innerHeight) < 2; }), 'celular: filtros em folha inferior');
    await m.p.click('label.fopt:has(input[data-g="disponibilidade"])');
    await m.p.waitForTimeout(300);
    ok((await m.p.textContent('#filtrosVer')).includes('1 produto'), 'celular: botão mostra a contagem ("Ver 1 produto")');
    await m.p.click('#filtrosVer');
    await m.p.waitForTimeout(500);
    ok(!(await m.p.evaluate(() => document.querySelector('#filtros').classList.contains('open'))) && (await m.p.$$eval('#catalogBody .pc', (x) => x.length)) === 1, 'celular: fecha e mostra o resultado');
    ok(await m.p.evaluate(() => getComputedStyle(document.querySelector('#catalogBody .grid')).gridTemplateColumns.split(' ').length === 2), 'celular: 2 colunas de produtos');
    await m.ctx.close();
  }

  /* ---------- 7. busca ---------- */
  sec('7. Busca');
  {
    const { ctx, p } = await abrir(browser, DESK);
    await p.goto(DEM + '/', { waitUntil: 'networkidle' });
    await p.fill('#q', 'fone');
    await p.waitForTimeout(250);
    ok(await p.isVisible('#sugg a[href="/produto/fone-bluetooth-wireless/"]'), 'sugestão de produto a partir do catálogo');
    await p.click('#sugg a[href="/produto/fone-bluetooth-wireless/"]');
    await p.waitForURL('**/produto/fone-bluetooth-wireless/');
    ok(true, 'sugestão leva à página do produto');
    await p.goto(DEM + '/?q=carregador', { waitUntil: 'networkidle' });
    ok((await p.$$eval('#catalogBody .pc', (x) => x.map((c) => c.dataset.id))).includes('carregador-usb-c-20w'), 'resultado da busca pela URL (?q=)');
    await p.goto(PUB + '/', { waitUntil: 'networkidle' });
    await p.fill('#q', 'fone');
    await p.locator('#searchForm').evaluate((f) => f.requestSubmit());
    await p.waitForTimeout(500);
    ok(await p.isVisible('text=Nenhum produto encontrado'), 'público sem produtos: busca explica e oferece WhatsApp');
    await ctx.close();
    const m = await abrir(browser, PHONE);
    await m.p.goto(DEM + '/carregadores/', { waitUntil: 'networkidle' });
    await m.p.click('.tabbar [data-open-search]');
    await m.p.waitForTimeout(400);
    ok(await m.p.evaluate(() => document.activeElement.id === 'q2'), 'celular: "Buscar" abre a busca com foco no campo');
    await m.p.fill('#q2', 'smart');
    await m.p.waitForTimeout(250);
    ok(await m.p.isVisible('#sugg2 a[href="/produto/smartwatch-sport-black/"]'), 'celular: sugestão de produto');
    await m.ctx.close();
  }

  /* ---------- 8. sacola e mensagem (build de teste: link real) ---------- */
  sec('8. Sacola, quantidades, valores e WhatsApp');
  {
    const { ctx, p } = await abrir(browser, DESK);
    await p.goto(TST + '/carregadores/', { waitUntil: 'networkidle' });
    await p.click('.hdr-bag');
    await p.waitForTimeout(400);
    ok(await p.isVisible('text=Sua sacola está vazia'), 'sacola vazia com estado próprio');
    ok((await p.getAttribute('#cartSend', 'aria-disabled')) === 'true', 'sacola vazia não pode ser finalizada');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.activeElement.classList.contains('hdr-bag')), 'Esc fecha e devolve o foco');
    ok(await p.isDisabled('.pc[data-id="teste-indisponivel"] .pc-add'), 'produto indisponível não pode ser adicionado');
    await p.click('[data-add="teste-cabo-usb-c"]');
    ok(await p.evaluate(() => document.querySelector('[data-add="teste-cabo-usb-c"]').classList.contains('added')), 'botão confirma a adição');
    await p.goto(TST + '/produto/teste-capinha-cores/', { waitUntil: 'networkidle' });
    ok(await p.isDisabled('input[name=pdOpt][value="Rosa"]'), 'variação indisponível bloqueada');
    await p.check('input[name=pdOpt][value="Laranja"]', { force: true });
    ok((await p.textContent('#pdPrice')).includes('34,90') && (await p.textContent('#pdOptName')) === 'Laranja', 'preço e nome mudam com a variação');
    await p.click('[data-pdq="1"]');
    await p.click('#pdAdd');
    await p.waitForTimeout(200);
    await p.reload({ waitUntil: 'networkidle' });
    ok((await p.textContent('.hdr-bag [data-count]')) === '3', 'sacola persiste após recarregar (3 itens)');
    await p.click('.hdr-bag');
    await p.waitForTimeout(400);
    const sum = await p.textContent('#cartSum');
    ok(/Total de itens\s*3/.test(sum) && sum.includes('89,70'), 'total correto (R$ 19,90 + 2 × R$ 34,90 = R$ 89,70)');
    const msg = waMsg(await p.getAttribute('#cartSend', 'href'));
    ok((await p.getAttribute('#cartSend', 'href')).startsWith(`https://wa.me/${WA}?text=`), 'finaliza no WhatsApp oficial');
    const esperado = ['Olá, Júnior Tech! Gostaria de realizar um pedido.', '*MEU PEDIDO*', '01 — [TESTE] Cabo USB-C', 'Modelo: TST-1M',
      'Quantidade: 1', 'Valor unitário: R$ 19,90', 'Subtotal: R$ 19,90', '————————————', '02 — [TESTE] Capinha', 'Variação: Cor: Laranja',
      'Quantidade: 2', 'Valor unitário: R$ 34,90', 'Subtotal: R$ 69,80', '*RESUMO DO PEDIDO*', 'Total de itens: 3', 'Valor total dos produtos: R$ 89,70',
      'Gostaria de confirmar a disponibilidade e combinar a forma de pagamento e retirada ou entrega.'];
    const faltando = esperado.filter((l) => !msg.includes(l));
    if (faltando.length) console.log(msg, '\nFALTANDO:', faltando);
    ok(!faltando.length, 'mensagem única com todos os itens no padrão definido');
    ok(!/undefined|null|NaN/.test(msg) && !msg.split('02 —')[1].includes('Modelo:'), 'campos vazios omitidos');
    await p.click('[data-dq="-1"][data-key="teste-capinha-cores|Laranja"]');
    await p.waitForTimeout(150);
    ok((await p.textContent('#cartSum')).includes('54,80'), 'diminuir quantidade recalcula (R$ 54,80)');
    await p.click('[data-rm="teste-cabo-usb-c|"]');
    await p.waitForTimeout(150);
    ok((await p.textContent('#cartSum')).includes('34,90') && (await p.$$eval('.cart-item', (x) => x.length)) === 1, 'remover item recalcula');
    await p.keyboard.press('Escape');
    await p.goto(TST + '/fones/', { waitUntil: 'networkidle' });
    await p.click('[data-add="teste-fone-sem-preco"]');
    await p.click('.hdr-bag');
    await p.waitForTimeout(300);
    const msg2 = waMsg(await p.getAttribute('#cartSend', 'href'));
    ok(msg2.includes('Valor: a consultar') && msg2.includes('+ itens a consultar'), 'produto sem preço: "a consultar" na mensagem');
    ok(await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('juniortech-sacola')); return Object.keys(s).every((k) => ['v', 'itens'].includes(k)) && s.itens.every((i) => Object.keys(i).every((k) => ['id', 'v', 'q'].includes(k))); }), 'sacola salva só id, variação e quantidade (nenhum dado pessoal)');
    await p.goto(TST + '/produto/teste-cabo-usb-c/', { waitUntil: 'networkidle' });
    await p.evaluate(() => { window.__open = []; window.open = (u) => { window.__open.push(u); }; });
    await p.click('#pdWa');
    const u = await p.evaluate(() => window.__open[0]);
    ok(u && u.startsWith(`https://wa.me/${WA}`) && waMsg(u).includes('01 — [TESTE] Cabo USB-C') && waMsg(u).includes('Quantidade: 1'), '"Comprar pelo WhatsApp" envia só o produto da página');
    ok(!p.errs.length, 'sem erros de JavaScript no fluxo' + (p.errs.length ? ' → ' + p.errs.join(' | ') : ''));
    await ctx.close();
  }

  /* ---------- 9. demonstração: prévia sem enviar à loja ---------- */
  sec('9. Modo demonstrativo');
  {
    const { ctx, p } = await abrir(browser, DESK);
    const popups = [];
    ctx.on('page', (np) => popups.push(np.url()));
    await p.goto(DEM + '/capinhas/', { waitUntil: 'networkidle' });
    ok(await p.isVisible('.env-flag'), 'selo discreto de catálogo demonstrativo');
    await p.click('[data-quick="capinha-transparente-reforcada"]');
    await p.waitForTimeout(450);
    ok(await p.isVisible('#qv') && await p.isVisible('.qv-more'), 'escolha rápida (secundária) com link para a página do produto');
    await p.check('input[name=qvOpt][value="iPhone 14"]', { force: true });
    await p.click('#qvAdd');
    await p.waitForTimeout(500);
    await p.click('.hdr-bag');
    await p.waitForTimeout(450);
    await p.click('#cartSend');
    await p.waitForTimeout(500);
    const prev = await p.textContent('#previewMsg');
    ok(await p.isVisible('#preview') && prev.includes('01 — Capinha Transparente Reforçada') && prev.includes('Variação: Modelo do aparelho: iPhone 14') && prev.includes('Valor total dos produtos: R$ 29,90'), 'finalizar mostra a prévia da mensagem');
    ok(!popups.length && !p.reqs.some((x) => x.includes('wa.me') || x.includes('whatsapp')) && p.url().startsWith(DEM), 'nenhum pedido fictício enviado ao WhatsApp da loja');
    await ctx.close();
  }

  /* ---------- 10. transição catálogo → produto ---------- */
  sec('10. Transições');
  {
    const { ctx, p } = await abrir(browser, DESK);
    await p.goto(DEM + '/fones/', { waitUntil: 'networkidle' });
    ok(await p.evaluate(() => CSS.supports('view-transition-name: a') && 'onpagereveal' in window), 'navegador com View Transitions entre páginas');
    await p.click('.pc[data-id="fone-bluetooth-wireless"] .pc-name a');
    await p.waitForURL('**/produto/fone-bluetooth-wireless/');
    await p.waitForTimeout(500);
    ok(await p.isVisible('h1'), 'clique no card abre a página do produto com transição');
    await p.goBack({ waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    ok(p.url().endsWith('/fones/') && await p.isVisible('.pc[data-id="fone-bluetooth-wireless"]'), 'voltar retorna ao catálogo');
    ok(!p.errs.length, 'sem erros nas transições' + (p.errs.length ? ' → ' + p.errs.join(' | ') : ''));
    await ctx.close();
    const r = await abrir(browser, { ...DESK, reducedMotion: 'reduce' });
    await r.p.goto(DEM + '/fones/', { waitUntil: 'networkidle' });
    await r.p.click('.pc[data-id="fone-bluetooth-wireless"] .pc-name a');
    await r.p.waitForURL('**/produto/fone-bluetooth-wireless/');
    ok(await r.p.isVisible('h1') && !r.p.errs.length, 'movimento reduzido: navegação normal, sem erros');
    await r.ctx.close();
  }

  /* ---------- 11. privacidade e cookies ---------- */
  sec('11. Privacidade e cookies');
  {
    const { ctx, p } = await abrir(browser, DESK);
    await p.goto(PUB + '/', { waitUntil: 'networkidle' });
    ok(!(await p.$('#consent')) && !(await ctx.cookies()).length, 'público: nenhum cookie e nenhum aviso (só recursos necessários)');
    await p.goto(PUB + '/privacidade/', { waitUntil: 'networkidle' });
    ok(await p.isVisible('text=juniortech-sacola'), 'política de privacidade lista o armazenamento local da sacola');
    await p.evaluate(() => localStorage.setItem('juniortech-sacola', '{"v":2,"itens":[]}'));
    await p.click('[data-limpar-dados]');
    ok(await p.evaluate(() => localStorage.getItem('juniortech-sacola') === null), 'botão "Limpar dados salvos" apaga a sacola');
    await ctx.close();
    const t = await abrir(browser, DESK, { aviso: true });
    await t.p.goto(TST + '/', { waitUntil: 'networkidle' });
    ok(await t.p.isVisible('#consent'), 'com tecnologia opcional (teste): aviso aparece');
    const btns = await t.p.$$eval('#consent .consent-btns .btn:not([hidden])', (b) => b.map((x) => [x.textContent, getComputedStyle(x).backgroundColor]));
    ok(btns.length === 3 && btns[0][1] === btns[1][1], 'Aceitar e Recusar com o mesmo destaque; Personalizar disponível');
    await t.p.click('[data-consent-act="personalizar"]');
    ok(await t.p.evaluate(() => [...document.querySelectorAll('[data-consent]')].every((c) => !c.checked)), 'nada pré-selecionado');
    await t.p.click('[data-consent-act="recusar"]');
    await t.p.reload({ waitUntil: 'networkidle' });
    ok(await t.p.isHidden('#consent') && !(await t.ctx.cookies()).length, 'recusa salva e respeitada ao recarregar');
    await t.p.click('[data-consent-open]');
    ok(await t.p.isVisible('#consent'), 'rodapé reabre as preferências de cookies');
    await t.ctx.close();
  }

  /* ---------- 12. assistência ---------- */
  sec('12. Orçamento da assistência');
  {
    const { ctx, p } = await abrir(browser, PHONE);
    await p.goto(PUB + '/assistencia-tecnica/', { waitUntil: 'networkidle' });
    await p.evaluate(() => { window.__open = []; window.open = (u) => { window.__open.push(u); }; });
    await p.check('input[name=aparelho][value=notebook]', { force: true });
    await p.fill('input[name=modelo]', 'Modelo X');
    await p.evaluate(() => { document.querySelector('textarea[name=problema]').value = 'Não liga\u0007\u0000' + 'x'.repeat(600); });
    await p.click('#svcForm button[type=submit]');
    const u = await p.evaluate(() => window.__open[0]);
    const m = u ? waMsg(u) : '';
    ok(u && u.includes(WA) && m.includes('Aparelho: Notebook') && m.includes('Marca e modelo: Modelo X') && m.includes('Não liga'), 'mensagem de orçamento completa');
    ok(!/[\u0000-\u0008]/.test(m) && !m.includes('x'.repeat(501)), 'texto digitado: caracteres de controle removidos e tamanho limitado (não entra no HTML)');
    await ctx.close();
  }
} catch (e) {
  fails++;
  console.error('ERRO', e);
} finally {
  await browser.close();
  servers.forEach((s) => s.kill());
}
console.log(`\n${passes} aprovados, ${fails} falhas`);
process.exit(fails ? 1 : 0);
