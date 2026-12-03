/* =========================================================
   Build · npm run build        → dist/        (versão pública)
           npm run build:teste  → dist-teste/  (com produtos fictícios)
   Gera HTML estático por página, empacota JS e CSS minificados.
   ========================================================= */
import { build as esbuild } from 'esbuild';
import { rm, mkdir, cp, writeFile, readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { LOJA, ASSISTENCIA } from '../dados/loja.js';
import { CATEGORIAS, PRODUTOS, CONFIG } from '../dados/catalogo.js';
import { HERO } from '../dados/campanhas.js';
import { normalizar } from '../src/normalizar.js';
import { criarPaginas } from '../src/pagina.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TESTE = process.argv.includes('--teste');
const OUT = path.join(ROOT, TESTE ? 'dist-teste' : 'dist');
const avisos = [];
const avisar = (m) => avisos.push(m);
const t0 = Date.now();

let produtosFonte = PRODUTOS;
if (TESTE) {
  const { PRODUTOS_TESTE } = await import('../dados/teste.js');
  produtosFonte = [...PRODUTOS, ...PRODUTOS_TESTE];
}
const { categorias, produtos } = normalizar(CATEGORIAS, produtosFonte, avisar);
for (const id of HERO) if (!CATEGORIAS[id]?.banner) avisar(`Abertura: categoria "${id}" sem banner: ignorada.`);

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(path.join(ROOT, 'public'), OUT, { recursive: true });

// fotos de produto ausentes
for (const p of produtos) for (const f of p.fotos) {
  if (!existsSync(path.join(OUT, 'assets/img/p', `${f}-360.webp`)) && !(TESTE && f.startsWith('teste-'))) {
    avisar(`Produto "${p.id}": foto "${f}" não encontrada. Rode npm run imagens.`);
  }
}
if (TESTE) {
  const { FOTOS_TESTE } = await import('../dados/teste.js');
  const { default: sharp } = await import('sharp');
  await mkdir(path.join(OUT, 'assets/img/p'), { recursive: true });
  for (const [nome, src] of Object.entries(FOTOS_TESTE)) {
    for (const w of [360, 720]) for (const fmt of ['avif', 'webp']) {
      await sharp(path.join(ROOT, src)).resize(w, w)[fmt]({ quality: fmt === 'avif' ? 52 : 80 }).toFile(path.join(OUT, `assets/img/p/${nome}-${w}.${fmt}`));
    }
  }
}

const hash = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);
const dados = { categorias, produtos, porPagina: CONFIG.porPagina || 12 };

// JS: dados do catálogo entram como módulo virtual (sem requisição extra)
const js = await esbuild({
  entryPoints: [path.join(ROOT, 'src/app.js')],
  bundle: true, minify: true, format: 'iife', target: ['chrome80', 'safari15', 'firefox80', 'edge88'], write: false, legalComments: 'none',
  plugins: [{
    name: 'dados',
    setup(b) {
      b.onResolve({ filter: /^virtual:dados$/ }, () => ({ path: 'dados', namespace: 'v' }));
      b.onLoad({ filter: /.*/, namespace: 'v' }, () => ({
        contents: `export default ${JSON.stringify({ ...dados, loja: { wa: LOJA.whatsapp, unidade: LOJA.unidade.nome, assistencia: ASSISTENCIA } })};`,
        loader: 'js'
      }));
    }
  }]
});
const css = await esbuild({ entryPoints: [path.join(ROOT, 'src/styles.css')], bundle: true, minify: true, write: false, target: ['safari14', 'chrome90', 'firefox90'], external: ['/assets/*'] });
const jsBuf = js.outputFiles[0].contents, cssBuf = css.outputFiles[0].contents;
const assets = { js: `/assets/app.${hash(jsBuf)}.js`, css: `/assets/app.${hash(cssBuf)}.css` };
await writeFile(path.join(OUT, assets.js), jsBuf);
await writeFile(path.join(OUT, assets.css), cssBuf);

// páginas
const P = criarPaginas({ LOJA, ASSISTENCIA, HERO, dados, assets, teste: TESTE });
const pages = [['index.html', P.home()], ['404.html', P.naoEncontrada()]];
for (const c of categorias) pages.push([`${c.id}/index.html`, P.categoria(c)]);
for (const [f, html] of pages) {
  await mkdir(path.dirname(path.join(OUT, f)), { recursive: true });
  await writeFile(path.join(OUT, f), html.replace(/\n\s*\n/g, '\n'));
}

// SEO
const hoje = new Date().toISOString().slice(0, 10);
const urls = ['/', ...categorias.map((c) => `/${c.id}/`)];
await writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${LOJA.site}${u}</loc><lastmod>${hoje}</lastmod></url>`).join('\n')}\n</urlset>\n`);
await writeFile(path.join(OUT, 'robots.txt'), TESTE ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${LOJA.site}/sitemap.xml\n`);
await writeFile(path.join(OUT, 'site.webmanifest'), JSON.stringify({
  name: LOJA.nome, short_name: LOJA.nome, lang: 'pt-BR', start_url: '/', display: 'browser',
  background_color: '#151517', theme_color: '#151517',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }]
}));

// relatório
const gz = async (b) => (await import('node:zlib')).gzipSync(b).length;
console.log(`${TESTE ? 'TESTE' : 'Produção'} · ${pages.length} páginas · ${produtos.length} produtos · ${Date.now() - t0} ms`);
console.log(`JS  ${(jsBuf.length / 1024).toFixed(1)} KB (${((await gz(jsBuf)) / 1024).toFixed(1)} KB gzip)`);
console.log(`CSS ${(cssBuf.length / 1024).toFixed(1)} KB (${((await gz(cssBuf)) / 1024).toFixed(1)} KB gzip)`);
console.log(`HTML início ${((await gz(Buffer.from(pages[0][1]))) / 1024).toFixed(1)} KB gzip`);
avisos.forEach((a) => console.warn('! ' + a));
if (!TESTE && produtos.some((p) => /teste/i.test(p.id))) { console.error('ERRO: produto de teste no build público.'); process.exit(1); }
