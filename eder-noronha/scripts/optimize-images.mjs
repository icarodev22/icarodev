// Gera derivados web a partir de /originals (os originais nunca são alterados).
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = (f) => (f.startsWith("assets/") ? path.join(root, f) : path.join(root, "originals", f));
const out = path.join(root, "public", "img");

// Fonte única de verdade: cada foto aparece uma vez no site.
// SaveClip.App_655413791 (1).jpg é duplicata byte a byte e foi descartada.
// IMG_0087.JPG: usado em Contrate a partir do recorte assets/cutouts/IMG_0087-recorte.png
// (gerado por scripts/cutout.py; a marca d'água fazia parte do fundo removido).
const jobs = [
  { key: "hero-boat", file: "SaveClip.App_583103528_18079824068178154_2843486769423977683_n.jpg", widths: [640, 960, 1440], q: 74 },
  { key: "portrait-hood", file: "IMG_0370.png", widths: [480, 800, 1080], q: 80, alpha: true },
  { key: "portrait-black", file: "assets/cutouts/IMG_0087-recorte.png", widths: [480, 800, 1268], q: 82, alpha: true },
  { key: "portrait-presskit", file: "@guilhermedsgn - EDER PRESSKIT-62-PhotoRoom.png-PhotoRoom.png", widths: [480, 853], q: 80, alpha: true },
  { key: "exp-deck-crowd", file: "SaveClip.App_663189702_18568503250024127_6754227997835600587_n.jpg", widths: [600, 900, 1200], q: 72 },
  { key: "exp-boat-decks", file: "SaveClip.App_584279306_18079824050178154_7065667542860470426_n.jpg", widths: [600, 900, 1200], q: 72 },
  { key: "exp-dance", file: "SaveClip.App_655413791_18096891416068516_103943089265007755_n.jpg", widths: [600, 900, 1200], q: 72 },
  { key: "exp-booth", file: "SaveClip.App_655228562_18106166947895130_2511591906238935228_n.jpg", widths: [600, 900, 1200], q: 72 },
];

await mkdir(out, { recursive: true });
const manifest = {};
for (const j of jobs) {
  const meta = await sharp(src(j.file)).rotate().metadata();
  const entry = { width: meta.width, height: meta.height, files: [] };
  for (const w of j.widths) {
    const width = Math.min(w, meta.width);
    const name = `${j.key}-${width}.webp`;
    await sharp(src(j.file)).rotate().resize({ width }).webp({ quality: j.q, alphaQuality: 90, effort: 5 }).toFile(path.join(out, name));
    entry.files.push({ w: width, name });
  }
  manifest[j.key] = entry;
  console.log(j.key, entry.files.map((f) => f.name).join(", "));
}

// Imagem de compartilhamento (Open Graph)
await sharp(src(jobs[0].file)).resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(out, "og.jpg"));

await writeFile(path.join(root, "lib", "media-manifest.json"), JSON.stringify(manifest, null, 2));

// Favicon provisório (monograma) a partir do SVG
const svg = await (await import("node:fs/promises")).readFile(path.join(root, "public", "favicon.svg"));
await sharp(svg).resize(180, 180).png().toFile(path.join(root, "public", "apple-touch-icon.png"));
await sharp(svg).resize(32, 32).png().toFile(path.join(root, "public", "favicon-32.png"));
console.log("ok");
