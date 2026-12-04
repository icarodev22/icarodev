/* =========================================================
   Pipeline de imagens · npm run imagens
   Lê imagens-originais/ e gera AVIF + WebP em public/assets/img/
   nas larguras usadas pelo site. Só reprocessa o que mudou.
   ========================================================= */
import sharp from 'sharp';
import { readdir, mkdir, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'imagens-originais');
const OUT = path.join(ROOT, 'public/assets/img');
const FORCE = process.argv.includes('--force');
const json = (f) => JSON.parse(readFileSync(path.join(ROOT, 'dados', f), 'utf8'));
const LOJA = json('loja.json');
// categorias + assistência técnica (mesmo padrão de banner e recortes)
const CATEGORIAS = { ...json('categorias.json').categorias, 'assistencia-tecnica': LOJA.assistencia };

const Q = { avif: { quality: 52, effort: 6 }, webp: { quality: 80, effort: 6 } };
const BANNER_W = [800, 1280, 2000];               // desktop/tablet: arte inteira (3:1)
const MOBILE = { w: [480, 800], ratio: 16 / 10 }; // celular: recorte próprio por categoria
const THUMB = { w: [360, 560], ratio: 4 / 5 };    // miniatura da categoria
const PROD_W = [400, 800];   // catálogo e página do produto (AVIF + WebP)
const ZOOM_W = 1200;         // ampliação sob demanda (somente WebP, nunca maior que o original)

const report = [];
const isImg = (f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f);
const findSrc = async (dir, name) => (await readdir(dir).catch(() => [])).find((f) => isImg(f) && f.replace(/\.[^.]+$/, '') === name);

async function fresh(src, out) {
  if (FORCE || !existsSync(out)) return false;
  return (await stat(out)).mtimeMs >= (await stat(src)).mtimeMs;
}

async function emit(pipeline, outBase, src) {
  for (const fmt of ['avif', 'webp']) {
    const out = `${outBase}.${fmt}`;
    if (await fresh(src, out)) continue;
    const buf = await pipeline.clone()[fmt](Q[fmt]).toBuffer();
    await writeFile(out, buf);
    report.push([path.relative(OUT, out), buf.length]);
  }
}

/* Recorte por ponto de foco, sem distorcer: usa a altura inteira
   da arte e desloca a janela horizontalmente até o foco. */
function cropBox(W, H, ratio, fx, fy = 50) {
  let w = W, h = Math.round(W / ratio);
  if (h > H) { h = H; w = Math.round(H * ratio); }
  const left = Math.min(Math.max(Math.round((fx / 100) * W - w / 2), 0), W - w);
  const top = Math.min(Math.max(Math.round((fy / 100) * H - h / 2), 0), H - h);
  return { left, top, width: w, height: h };
}

async function banners() {
  const dir = path.join(SRC, 'banners');
  await mkdir(path.join(OUT, 'b'), { recursive: true });
  // arte inteira (compartilhada entre categorias que usam o mesmo arquivo)
  for (const f of (await readdir(dir)).filter(isImg)) {
    const name = f.replace(/\.[^.]+$/, '');
    const src = path.join(dir, f);
    const { width: W } = await sharp(src).metadata();
    for (const w of BANNER_W.filter((w) => w <= W)) {
      await emit(sharp(src).resize({ width: w }), path.join(OUT, 'b', `${name}-${w}`), src);
    }
  }
  // recortes por categoria
  for (const [id, c] of Object.entries(CATEGORIAS)) {
    if (!c.banner) continue;
    const file = await findSrc(dir, c.banner);
    if (!file) { console.warn(`! banner "${c.banner}" da categoria ${id} não encontrado`); continue; }
    const src = path.join(dir, file);
    const { width: W, height: H } = await sharp(src).metadata();
    const m = cropBox(W, H, MOBILE.ratio, c.foco?.celular ?? 50);
    for (const w of MOBILE.w) {
      await emit(sharp(src).extract(m).resize({ width: w }), path.join(OUT, 'b', `cat-${id}-m-${w}`), src);
    }
    const t = cropBox(W, H, THUMB.ratio, c.foco?.miniatura ?? 50);
    for (const w of THUMB.w) {
      await emit(sharp(src).extract(t).resize({ width: w }), path.join(OUT, 'b', `cat-${id}-t-${w}`), src);
    }
  }
}

/* Fotos de produto: imagens-originais/produtos/<pasta>/<arquivo>
   → public/assets/products/<pasta>/<arquivo>-400|800.(avif|webp) e -1200.webp
   Quadradas, sem ampliar além do tamanho original. */
async function produtos() {
  const dir = path.join(SRC, 'produtos');
  for (const sub of (await readdir(dir, { withFileTypes: true }).catch(() => [])).filter((d) => d.isDirectory())) {
    const out = path.join(ROOT, 'public/assets/products', sub.name);
    await mkdir(out, { recursive: true });
    for (const f of (await readdir(path.join(dir, sub.name))).filter(isImg)) {
      const name = f.replace(/\.[^.]+$/, '');
      const src = path.join(dir, sub.name, f);
      const { width: W, height: H } = await sharp(src).metadata();
      const side = Math.min(W, H);
      const sq = () => sharp(src).resize({ width: side, height: side, fit: 'cover' });
      for (const w of PROD_W.filter((w) => w <= side)) await emit(sq().resize(w, w), path.join(out, `${name}-${w}`), src);
      const z = path.join(out, `${name}-${ZOOM_W}.webp`);
      if (!(await fresh(src, z))) {
        const buf = await sq().resize(Math.min(ZOOM_W, side), Math.min(ZOOM_W, side)).webp({ quality: 84, effort: 6 }).toBuffer();
        await writeFile(z, buf); report.push([path.relative(ROOT, z), buf.length]);
      }
    }
  }
}

async function marca() {
  const dir = path.join(SRC, 'marca');
  const out = path.join(OUT, 'm');
  await mkdir(out, { recursive: true });
  const logo = path.join(dir, 'logo.png');
  // logo do cabeçalho/rodapé (2x a altura de exibição)
  for (const h of [64, 128]) {
    const o = path.join(out, `logo-${h}.webp`);
    if (!(await fresh(logo, o))) {
      const buf = await sharp(logo).resize({ height: h }).webp({ quality: 90, alphaQuality: 100 }).toBuffer();
      await writeFile(o, buf); report.push([path.relative(OUT, o), buf.length]);
    }
  }
  // ícones
  const BG = { r: 14, g: 14, b: 15, alpha: 1 };
  const icon = async (size, file, pad = 0.16) => {
    const o = path.join(ROOT, 'public', file);
    if (await fresh(logo, o)) return;
    const inner = Math.round(size * (1 - pad * 2));
    const l = await sharp(logo).resize({ width: inner, height: inner, fit: 'inside' }).toBuffer();
    const buf = await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
      .composite([{ input: l, gravity: 'center' }]).png({ compressionLevel: 9 }).toBuffer();
    await writeFile(o, buf); report.push([file, buf.length]);
  };
  await icon(32, 'favicon-32.png', 0.06);
  await icon(180, 'apple-touch-icon.png');
  await icon(192, 'icon-192.png');
  await icon(512, 'icon-512.png', 0.2);

  // fachada da loja (vertical 4:5)
  const fach = path.join(dir, `${LOJA.unidade.foto}.jpg`);
  if (existsSync(fach)) {
    const m = await sharp(fach).metadata();
    const box = cropBox(m.width, m.height, 4 / 5, 50, 40);
    for (const w of [480, 720]) {
      await emit(sharp(fach).extract(box).resize({ width: w }), path.join(out, `${LOJA.unidade.foto}-${w}`), fach);
    }
  }

  // imagem de compartilhamento (Open Graph) 1200x630
  const ogSrc = path.join(SRC, 'banners', 'carregadores.webp');
  const og = path.join(ROOT, 'public', 'og.jpg');
  if (existsSync(ogSrc) && !(await fresh(ogSrc, og))) {
    const base = await sharp(ogSrc).resize({ width: 1200, height: 630, fit: 'cover', position: 'attention' }).toBuffer();
    const l = await sharp(logo).resize({ height: 120 }).toBuffer();
    const shade = Buffer.from(`<svg width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#0e0e0f" stop-opacity=".85"/><stop offset=".55" stop-color="#0e0e0f" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`);
    const buf = await sharp(base).composite([{ input: shade }, { input: l, left: 64, top: 64 }]).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
    await writeFile(og, buf); report.push(['og.jpg', buf.length]);
  }

  // vídeo da inauguração: versão leve, carregada só sob demanda
  const vid = path.join(dir, 'inauguracao.mp4');
  const vout = path.join(ROOT, 'public/assets/media/inauguracao.mp4');
  if (existsSync(vid) && !(await fresh(vid, vout))) {
    await mkdir(path.dirname(vout), { recursive: true });
    try {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', vid, '-vf', 'scale=540:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28',
        '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', vout]);
      report.push(['media/inauguracao.mp4', (await stat(vout)).size]);
    } catch { console.warn('ffmpeg indisponível: vídeo não reprocessado'); }
  }
}

function kb(n) { return (n / 1024).toFixed(1).padStart(7) + ' KB'; }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await banners();
  await produtos();
  await marca();
  report.forEach(([f, n]) => console.log(kb(n), f));
  console.log(report.length ? `\n${report.length} arquivo(s) gerado(s).` : 'Nada para atualizar.');
}

