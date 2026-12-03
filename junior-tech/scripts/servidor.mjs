/* Servidor estático local para conferir o build: npm run preview [-- --teste] [--port 4173] */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', process.argv.includes('--teste') ? 'dist-teste' : 'dist');
const i = process.argv.indexOf('--port');
const PORT = i > 0 ? Number(process.argv[i + 1]) : 4173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html'); } catch { /* 404 abaixo */ }
  let status = 200, body;
  try { body = await readFile(f); } catch { status = 404; f = path.join(ROOT, '404.html'); body = await readFile(f); }
  const ext = path.extname(f);
  const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': /\/assets\//.test(p) ? 'public, max-age=31536000, immutable' : 'no-cache' };
  if (/html|css|javascript|json|xml|svg/.test(headers['Content-Type']) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = gzipSync(body); headers['Content-Encoding'] = 'gzip'; }
  res.writeHead(status, headers).end(body);
}).listen(PORT, () => console.log(`http://localhost:${PORT}  (${path.basename(ROOT)})`));
