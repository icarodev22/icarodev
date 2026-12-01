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
CSS, fontes, imagens e JavaScript ficam embutidos. Só os vídeos do YouTube dependem de conexão.

## Testes
```bash
npm run build && npm run standalone
npm test             # Playwright: site exportado + HTML autônomo
```

## Publicar na Vercel
1. Suba esta pasta para um repositório Git e importe-o na Vercel (o framework Next.js é detectado; `vercel.json` aponta a saída para `out/`).
2. Ou, pela CLI: `npx vercel` (pré-visualização) e `npx vercel --prod`.
3. Alternativa sem build: arraste a pasta `out/` para qualquer hospedagem estática.

## Imagens
Os originais ficam intactos em `originals/`. Para regenerar os derivados WebP:
```bash
npm run images
```

## Estrutura
- `app/` — layout, página e CSS global
- `components/` — seções (Hero, About, Experiences, Performance, Booking, Footer), menu e animações
- `lib/` — conteúdo oficial, mapa de imagens, fontes e GSAP
- `scripts/` — otimização de imagens, HTML autônomo e servidor estático
- `tests/` — suíte Playwright
- `originals/` — fotos originais enviadas

Consulte `AGENTS.md` para as diretrizes de direção artística e conteúdo.
