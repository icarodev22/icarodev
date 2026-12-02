# Eder Noronha — Daylight Experience

Site artístico do DJ Eder Noronha. Next.js (App Router) + React + TypeScript + GSAP/ScrollTrigger, exportado como site estático.

## Rodar localmente
```bash
npm install
npm run dev          # http://localhost:3000
```

## Build de produção (estático)
```bash
npm run build        # gera out/
npm start            # serve out/ em http://localhost:4173
```

## HTML autônomo (um arquivo, abre sem servidor)
```bash
npm run standalone   # gera dist/eder-noronha.html
```
CSS, fontes, imagens, JavaScript e o vídeo do hero (MP4, até 16 MB; acima disso fica a foto) ficam embutidos. Só os vídeos do YouTube e o presskit no Drive dependem de conexão.

## Testes
```bash
npm run build && npm run standalone
npm test             # Playwright: site exportado + HTML autônomo
```

## Publicar na Vercel
1. Suba esta pasta para um repositório Git e importe-o na Vercel (o framework Next.js é detectado; `vercel.json` aponta a saída para `out/`).
2. Ou, pela CLI: `npx vercel` (pré-visualização) e `npx vercel --prod`.
3. Alternativa sem build: arraste a pasta `out/` para qualquer hospedagem estática.

## Imagens e vídeo
Os originais ficam intactos em `originals/`. Para regenerar os derivados WebP:
```bash
npm run images
```
Vídeo do hero (requer ffmpeg com zscale, libx264 e libvpx-vp9). O original `originals/video/IMG_4963.MOV` (125 MB) não vai para o Git; coloque-o nessa pasta antes de rodar:
```bash
npm run video
```
Recorte do retrato de Contrate (requer Python com opencv-python-headless, pymatting e scipy):
```bash
python3 scripts/cutout.py originals/IMG_0087.JPG assets/cutouts/IMG_0087-recorte.png 1600
```

## Estrutura
- `app/` — layout, página e CSS global
- `components/` — seções (Hero, About, Experiences, Performance, Booking, Footer), menu e animações
- `lib/` — conteúdo oficial, mapa de imagens, fontes e GSAP
- `scripts/` — otimização de imagens, HTML autônomo e servidor estático
- `tests/` — suíte Playwright
- `originals/` — fotos originais enviadas

Consulte `AGENTS.md` para as diretrizes de direção artística e conteúdo.
