// Gera dist/eder-noronha.html: um único arquivo com CSS, fontes, imagens e JS embutidos.
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const manifest = JSON.parse(await readFile(path.join(root, "lib", "media-manifest.json"), "utf8"));

// Uma largura por imagem, equilibrando nitidez e peso do arquivo.
const pick = { "hero-boat": 1440, "portrait-hood": 800, "portrait-presskit": 853, "portrait-black": 800, default: 900 };
const keyMap = {
  heroBoat: "hero-boat",
  portraitHood: "portrait-hood",
  portraitPresskit: "portrait-presskit",
  portraitBlack: "portrait-black",
  expDeckCrowd: "exp-deck-crowd",
  expBoatDecks: "exp-boat-decks",
  expDance: "exp-dance",
  expBooth: "exp-booth",
};

const entries = [];
for (const [js, key] of Object.entries(keyMap)) {
  const m = manifest[key];
  const want = pick[key] ?? pick.default;
  const file = m.files.find((f) => f.w === want) ?? m.files[m.files.length - 1];
  const b64 = (await readFile(path.join(root, "public", "img", file.name))).toString("base64");
  entries.push(
    `  ${js}: { src: "data:image/webp;base64,${b64}", srcSet: "", width: ${m.width}, height: ${m.height} },`,
  );
}
// Vídeo do hero: embute só o MP4 (H.264 toca no Chrome, Safari e Edge) se couber no limite.
const MAX_VIDEO_MB = Number(process.env.MAX_VIDEO_MB || 16);
let heroVideoTs = "null";
let heroVideoData = "";
try {
  const vm = JSON.parse(await readFile(path.join(root, "lib", "video-manifest.json"), "utf8")).hero;
  if (vm) {
    const files = await Promise.all(["desktop", "mobile"].map((k) => readFile(path.join(root, "public", vm[k].mp4))));
    const mb = files.reduce((a, b) => a + b.length, 0) / 1048576;
    if (mb <= MAX_VIDEO_MB) {
      const uri = (b) => `data:video/mp4;base64,${b.toString("base64")}`;
      // Cada MP4 entra uma única vez; o campo webm aponta para a mesma string.
      heroVideoData = `const VD = "${uri(files[0])}";\nconst VM = "${uri(files[1])}";\n`;
      const v = (k, c) => `{ mp4: ${c}, webm: ${c}, width: ${vm[k].width}, height: ${vm[k].height} }`;
      heroVideoTs = `{ desktop: ${v("desktop", "VD")}, mobile: ${v("mobile", "VM")} }`;
    } else console.log(`vídeo (${mb.toFixed(1)} MB) acima de ${MAX_VIDEO_MB} MB: HTML autônomo usa a foto do hero`);
  }
} catch {}

const genDir = path.join(root, "standalone", ".gen");
await mkdir(genDir, { recursive: true });
const genMedia = path.join(genDir, "media.ts");
await writeFile(
  genMedia,
  `export type Media = { src: string; srcSet: string; width: number; height: number };\nexport const media = {\n${entries.join("\n")}\n};\nexport type MediaKey = keyof typeof media;\n` +
    `export type VideoSource = { mp4: string; webm: string; width: number; height: number };\n` +
    `export type HeroVideo = { desktop: VideoSource; mobile: VideoSource } | null;\n` +
    heroVideoData +
    `export const heroVideo: HeroVideo = ${heroVideoTs};\n`,
);

const result = await build({
  entryPoints: [path.join(root, "standalone", "entry.tsx")],
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  target: ["es2019", "safari14"],
  jsx: "automatic",
  outdir: genDir,
  absWorkingDir: root,
  tsconfig: path.join(root, "tsconfig.json"),
  loader: { ".woff2": "dataurl", ".woff": "dataurl", ".json": "json" },
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "error",
  plugins: [
    {
      name: "inline-media",
      setup(b) {
        b.onResolve({ filter: /^@\/lib\/media$/ }, () => ({ path: genMedia }));
      },
    },
  ],
});

const js = result.outputFiles.find((f) => f.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
const css = result.outputFiles.find((f) => f.path.endsWith(".css")).text.replace(/<\/style/gi, "<\\/style");
const favicon = "data:image/svg+xml;base64," + (await readFile(path.join(root, "public", "favicon.svg"))).toString("base64");

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#1749BD">
<title>Eder Noronha — Daylight Experience</title>
<meta name="description" content="DJ Eder Noronha. Daylight Experience: música, verão e mar. A regra é sentir de verdade.">
<link rel="icon" type="image/svg+xml" href="${favicon}">
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<noscript><p style="padding:24px;font-family:sans-serif">Ative o JavaScript para ver o site de Eder Noronha. Contato: <a href="https://wa.me/5581998624952">WhatsApp (81) 99862-4952</a> · <a href="mailto:djedernoronha@gmail.com">djedernoronha@gmail.com</a></p></noscript>
<script>${js}</script>
</body>
</html>
`;
await mkdir(path.join(root, "dist"), { recursive: true });
const out = path.join(root, "dist", "eder-noronha.html");
await writeFile(out, html);
console.log(`${out} — ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB`);
