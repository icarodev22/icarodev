/* =========================================================
   Build
     npm run build          → dist/        versão pública (somente produtos oficiais)
     npm run build:demo     → dist-demo/   apresentação (oficiais + demonstrativos)
     npm run build:teste    → dist-teste/  testes automatizados (+ produtos fictícios)
   Variável de ambiente JT_DEMO=1 faz "npm run build" gerar o catálogo
   demonstrativo em dist/ (útil para um link de prévia na Vercel).
   ========================================================= */
import { build as esbuild } from 'esbuild';
import { rm, mkdir, cp, writeFile, readFile, readdir, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizar } from '../src/normalizar.js';
import { criarPaginas, HEAD_SCRIPT, SPEC_RULES } from '../src/pagina.js';
import { productHref } from '../src/templates.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = async (f) => JSON.parse(await readFile(path.join(ROOT, 'dados', f), 'utf8'));
const MODO = process.argv.includes('--teste') ? 'teste' : (process.argv.includes('--demo') || process.env.JT_DEMO === '1') ? 'demo' : 'publico';
const OUT = path.join(ROOT, process.argv.includes('--teste') ? 'dist-teste' : process.argv.includes('--demo') ? 'dist-demo' : 'dist');
const avisos = [];
const avisar = (m) => avisos.push(m);
const t0 = Date.now();

const LOJA = await json('loja.json');
const CAT_CFG = await json('categorias.json');
const fontes = [{ itens: await json('produtos.json'), demonstrativo: false }];
if (MODO !== 'publico') fontes.push({ itens: await json('produtos.demo.json'), demonstrativo: true });
if (MODO === 'teste') {
  fontes.push({ itens: await json('produtos.teste.json'), demonstrativo: true });
  // valida o aviso de consentimento com uma tecnologia opcional fictícia
  LOJA.privacidade.tecnologias.push({ nome: 'exemplo-analise', tipo: 'Teste', categoria: 'analise', finalidade: 'Somente para testes automatizados.', duracao: '-', fornecedor: 'Teste' });
}
const { categorias, produtos } = normalizar(CAT_CFG.categorias, fontes, avisar);
for (const id of LOJA.abertura) if (!CAT_CFG.categorias[id]?.banner) avisar(`Abertura: categoria "${id}" sem banner: ignorada.`);

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(path.join(ROOT, 'public'), OUT, { recursive: true });

// versão pública: só as fotos dos produtos publicados vão para o site
if (MODO === 'publico') {
  const usadas = new Set(produtos.flatMap((p) => p.fotos));
  const dir = path.join(OUT, 'assets/products');
  for (const sub of await readdir(dir).catch(() => [])) {
    for (const f of await readdir(path.join(dir, sub))) {
      if (!usadas.has(`${sub}/${f.replace(/-\d+\.(webp|avif)$/, '')}`)) await unlink(path.join(dir, sub, f));
    }
  }
}
// fotos ausentes
for (const p of produtos) for (const f of p.fotos) {
  if (!existsSync(path.join(OUT, 'assets/products', `${f}-400.webp`))) avisar(`Produto "${p.id}": foto "${f}" não encontrada. Rode npm run imagens.`);
}
// produtos demonstrativos não podem ir para a versão pública
if (MODO === 'publico' && produtos.some((p) => p.demo)) { console.error('ERRO: produto demonstrativo no build público.'); process.exit(1); }

// política de segurança: o script inline do <head> precisa estar autorizado no vercel.json
const vercel = await readFile(path.join(ROOT, 'vercel.json'), 'utf8');
for (const inline of [HEAD_SCRIPT, SPEC_RULES]) {
  const h = `'sha256-${createHash('sha256').update(inline).digest('base64')}'`;
  if (!vercel.includes(h)) {
    console.error(`ERRO: um script inline do <head> mudou. Atualize a Content-Security-Policy em vercel.json com ${h}`);
    process.exit(1);
  }
}

const hash = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);
const dados = { categorias, produtos, porPagina: CAT_CFG.porPagina || 12 };

// dados enviados ao navegador: só o necessário para catálogo, busca e sacola
const leve = produtos.map(({ descricao, caracteristicas, especificacoes, embalagem, garantia, compat, ...p }) => p);
const consentCats = [...new Set(LOJA.privacidade.tecnologias.filter((t) => t.categoria !== 'necessario').map((t) => t.categoria))];
const DADOS_JS = {
  modo: MODO,
  categorias: categorias.map(({ id, nome, descricao, banner, ordem, filtros, wa }) => ({ id, nome, descricao, banner, ordem, filtros, wa })),
  produtos: leve,
  porPagina: dados.porPagina,
  rotulos: CAT_CFG.rotulosFiltros,
  consent: consentCats,
  loja: { wa: LOJA.whatsapp, unidade: LOJA.unidade.nome, assistencia: LOJA.assistencia.aparelhos }
};
const js = await esbuild({
  entryPoints: [path.join(ROOT, 'src/app.js')],
  bundle: true, minify: true, format: 'iife', target: ['chrome80', 'safari15', 'firefox80', 'edge88'], write: false, legalComments: 'none',
  plugins: [{
    name: 'dados',
    setup(b) {
      b.onResolve({ filter: /^virtual:dados$/ }, () => ({ path: 'dados', namespace: 'v' }));
      b.onLoad({ filter: /.*/, namespace: 'v' }, () => ({ contents: `export default ${JSON.stringify(DADOS_JS)};`, loader: 'js' }));
    }
  }]
});
const css = await esbuild({ entryPoints: [path.join(ROOT, 'src/styles.css')], bundle: true, minify: true, write: false, target: ['safari15', 'chrome90', 'firefox90'], external: ['/assets/*'] });
const jsBuf = js.outputFiles[0].contents, cssBuf = css.outputFiles[0].contents;
const assets = { js: `/assets/app.${hash(jsBuf)}.js`, css: `/assets/app.${hash(cssBuf)}.css` };
await writeFile(path.join(OUT, assets.js), jsBuf);
await writeFile(path.join(OUT, assets.css), cssBuf);

// páginas
const P = criarPaginas({ LOJA, CAT_CFG, dados, assets, modo: MODO });
const pages = [['index.html', P.home()], ['404.html', P.naoEncontrada()], ['assistencia-tecnica/index.html', P.assistencia()], ['empresa/index.html', P.empresa()]];
for (const c of categorias) pages.push([`${c.id}/index.html`, P.categoria(c)]);
for (const p of produtos) pages.push([`produto/${p.id}/index.html`, P.produto(p)]);
for (const [slug, html] of P.legais()) pages.push([`${slug}/index.html`, html]);
for (const [f, html] of pages) {
  await mkdir(path.dirname(path.join(OUT, f)), { recursive: true });
  await writeFile(path.join(OUT, f), html.replace(/\n\s*\n/g, '\n'));
}

// SEO: páginas institucionais em minuta ficam fora do sitemap
const hoje = new Date().toISOString().slice(0, 10);
const urls = ['/', '/assistencia-tecnica/', ...categorias.map((c) => `/${c.id}/`), ...produtos.filter((p) => !p.demo).map(productHref),
  ...(LOJA.politicas.aprovadas ? [...P.legais().map(([s]) => `/${s}/`), '/empresa/'] : [])];
await writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${LOJA.site}${u}</loc><lastmod>${hoje}</lastmod></url>`).join('\n')}\n</urlset>\n`);
await writeFile(path.join(OUT, 'robots.txt'), MODO !== 'publico' ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${LOJA.site}/sitemap.xml\n`);
await writeFile(path.join(OUT, 'site.webmanifest'), JSON.stringify({
  name: LOJA.nome, short_name: LOJA.nome, lang: 'pt-BR', start_url: '/', display: 'browser',
  background_color: '#151517', theme_color: '#151517',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }]
}));

// relatório
const kb = (n) => (n / 1024).toFixed(1);
const NOME = { publico: 'Produção', demo: 'DEMONSTRATIVO', teste: 'TESTE' }[MODO];
console.log(`${NOME} · ${pages.length} páginas · ${produtos.length} produtos (${produtos.filter((p) => p.demo).length} demonstrativos) · ${Date.now() - t0} ms → ${path.basename(OUT)}/`);
console.log(`JS  ${kb(jsBuf.length)} KB (${kb(gzipSync(jsBuf).length)} KB gzip)`);
console.log(`CSS ${kb(cssBuf.length)} KB (${kb(gzipSync(cssBuf).length)} KB gzip)`);
console.log(`HTML início ${kb(gzipSync(Buffer.from(pages[0][1])).length)} KB gzip`);
avisos.forEach((a) => console.warn('! ' + a));
