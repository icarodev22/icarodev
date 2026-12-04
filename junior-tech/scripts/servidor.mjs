/* Servidor estático local para conferir o build.
   npm run preview [-- --demo | --teste] [--port 4173]
   Aplica os mesmos cabeçalhos de segurança do vercel.json. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const BASE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.join(BASE, process.argv.includes('--teste') ? 'dist-teste' : process.argv.includes('--demo') ? 'dist-demo' : 'dist');
const i = process.argv.indexOf('--port');
const PORT = i > 0 ? Number(process.argv[i + 1]) : 4173;
const SEC = Object.fromEntries(JSON.parse(readFileSync(path.join(BASE, 'vercel.json'), 'utf8')).headers
  .find((h) => h.source === '/(.*)').headers.filter((h) => h.key !== 'Strict-Transport-Security').map((h) => [h.key, h.value]));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
createServer(async (req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  // caminho do sistema (barras invertidas no Windows); nunca sai da pasta do build
  let f = path.resolve(ROOT, '.' + p);
  if (f !== ROOT && !f.startsWith(ROOT + path.sep)) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(f)).isDirectory()) {
      if (!p.endsWith('/')) { res.writeHead(308, { Location: p + '/' + new URL(req.url, 'http://x').search }).end(); return; }
      f = path.join(f, 'index.html');
    }
  } catch { /* 404 abaixo */ }
  let status = 200, body;
  try { body = await readFile(f); } catch { status = 404; f = path.join(ROOT, '404.html'); body = await readFile(f); }
  const ext = path.extname(f);
  const headers = { ...SEC, 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': /\/assets\//.test(p) ? 'public, max-age=31536000, immutable' : 'no-cache' };
  if (/html|css|javascript|json|xml|svg/.test(headers['Content-Type']) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = gzipSync(body); headers['Content-Encoding'] = 'gzip'; }
  res.writeHead(status, headers).end(body);
}).listen(PORT, () => console.log(`http://localhost:${PORT}  (${path.basename(ROOT)})`));
