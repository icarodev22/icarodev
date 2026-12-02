// Gera o vídeo do hero a partir do original do iPhone (HEVC 4K HDR/HLG, 60 fps, vertical).
// - Converte HDR (HLG/BT.2020) para SDR BT.709 com tone mapping "mobius" (cores fiéis, sem estourar brancos)
// - 30 fps, sem áudio, loop com fusão de 0,8 s (sem corte seco)
// - desktop 16:9 (faixa com o Morro do Pico, o DJ e os equipamentos) e mobile 9:16
// - MP4/H.264 (Safari/iOS, decodificação por hardware) + WebM/VP9 (Chrome/Android/Firefox)
// Uso: node scripts/optimize-video.mjs [originals/video/IMG_4963.MOV]
import { execFileSync } from "node:child_process";
import { mkdir, writeFile, stat, rm } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const input = path.resolve(root, process.argv[2] || "originals/video/IMG_4963.MOV");
const outDir = path.join(root, "public", "video");
await mkdir(outDir, { recursive: true });

const duration = parseFloat(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", input]).toString(),
);
const fade = 0.8;
const tonemap =
  "zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:t=linear:npl=203,format=gbrpf32le," +
  "zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p";
const color = ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv"];

// 1) Decodifica o 4K HDR uma única vez: intermediário SDR 1920 px de largura, 30 fps,
//    com o loop já fundido (fim → início em 0,8 s).
const tmp = path.join(outDir, ".intermediate.mp4");
console.log("→ intermediário (tone mapping + loop)");
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-filter_complex",
  `[0:v]${tonemap},fps=30,scale=1920:-2:flags=lanczos,setsar=1,split[a][b];` +
  `[a]trim=start=${fade},setpts=PTS-STARTPTS[a1];[b]trim=end=${fade},setpts=PTS-STARTPTS[b1];` +
  `[a1][b1]xfade=transition=fade:duration=${fade}:offset=${(duration - 2 * fade).toFixed(3)},format=yuv420p[v]`,
  "-map", "[v]", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "10", ...color, tmp], { stdio: "inherit" });

// 2) Versões finais. Bitrate limitado para carregar rápido sem perda visível.
const variants = {
  // Faixa a partir de 30% da altura: Morro do Pico, DJ e controladora.
  desktop: { vf: "crop=1920:1080:0:ih*0.25", w: 1920, h: 1080, x264: ["-crf", "24", "-maxrate", "3.6M", "-bufsize", "7M"], vp9: ["-crf", "36", "-b:v", "2.6M"] },
  mobile: { vf: "scale=900:1600:flags=lanczos", w: 900, h: 1600, x264: ["-crf", "25", "-maxrate", "2.8M", "-bufsize", "5.6M"], vp9: ["-crf", "37", "-b:v", "2M"] },
};
const manifest = {};
for (const [name, v] of Object.entries(variants)) {
  const mp4 = path.join(outDir, `hero-${name}.mp4`);
  const webm = path.join(outDir, `hero-${name}.webm`);
  console.log(`→ ${name} mp4`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-vf", `${v.vf},setsar=1`, "-an",
    "-c:v", "libx264", "-preset", "slow", ...v.x264, "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
    "-g", "60", "-movflags", "+faststart", "-tag:v", "avc1", ...color, mp4], { stdio: "inherit" });
  console.log(`→ ${name} webm`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-vf", `${v.vf},setsar=1`, "-an",
    "-c:v", "libvpx-vp9", ...v.vp9, "-row-mt", "1", "-deadline", "good", "-cpu-used", "3", "-pix_fmt", "yuv420p",
    "-g", "60", ...color, webm], { stdio: "inherit" });
  manifest[name] = { mp4: `/video/hero-${name}.mp4`, webm: `/video/hero-${name}.webm`, width: v.w, height: v.h };
  for (const f of [mp4, webm]) console.log(`  ${path.basename(f)} ${((await stat(f)).size / 1048576).toFixed(2)} MB`);
}
await rm(tmp, { force: true });
await writeFile(path.join(root, "lib", "video-manifest.json"), JSON.stringify({ hero: manifest }, null, 2) + "\n");
console.log("ok");
