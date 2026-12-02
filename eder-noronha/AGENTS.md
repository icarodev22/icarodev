# AGENTS.md — Eder Noronha · Daylight Experience

Diretrizes permanentes para quem (pessoa ou agente) for editar este projeto.

## Conceito
- Site artístico do DJ Eder Noronha. Ideia central: **Daylight Experience** — dia, verão, mar, embarcações, Fernando de Noronha.
- A atmosfera vem da **fotografia real**, da luz e do ritmo da página. Linguagem de portfólio editorial: base clara, tipografia expressiva, composição assimétrica.
- Evitar: estética de boate, elementos tropicais decorativos, emojis, gradientes chamativos, cards genéricos, números decorativos, textos de preenchimento.

## Paleta (não acrescentar cores de marca)
| Token | Hex | Uso |
|---|---|---|
| `--royal` | `#1749BD` | tipografia principal, Contrate, CTAs em fundo claro |
| `--sky` | `#BBDCE8` | Mídia, halos dos retratos, destaques em fundo escuro |
| `--sand` | `#F5F2E9` | base do site, Sobre, Experiências |
| `--ocean` | `#146B77` | ênfases em itálico, capa do vídeo 02 |
| `--deep` | `#18282F` | rodapé, scrims do hero |

## Tipografia
- **Barlow Condensed** (500/600/800) para títulos e rótulos em caixa alta; **Instrument Serif** (regular e itálico) para frases e ênfases.
- Fontes auto-hospedadas via `@fontsource` (`lib/fonts.ts`) — funcionam offline e no HTML autônomo. Não trocar por Google Fonts remoto.

## Conteúdo oficial (não inventar)
- Textos, contatos e vídeos ficam em `lib/content.ts`. O manifesto é o original, na íntegra; “A regra é sentir de verdade.” aparece só no hero.
- Proibido inventar biografia, eventos, clientes, depoimentos, números, redes sociais, legendas ou localizações.
- Contatos: WhatsApp (81) 99862-4952 · `djedernoronha@gmail.com` · Instagram `@djedernoronha`. Crédito: “Developed by Results.ag”.
- Seção **Mídia** (antiga Open Performance): vídeos `LB9kG_nRxTM` e `pOR49ChSOf8` (“Vídeo 01” / “Vídeo 02”; títulos oficiais não confirmados), **Entrevista** `tysgvx1yg6Q` e o card **Presskit** (“Acessar fotos”) que abre a pasta oficial no Google Drive em nova aba. Os quatro cards têm as mesmas dimensões; o presskit não usa ícone de reprodução.

## Fotografias
- **Originais em `originals/` nunca são editados.** Derivados web (WebP, várias larguras) são gerados por `npm run images` (`scripts/optimize-images.mjs`) em `public/img/` e listados em `lib/media-manifest.json`.
- Uso fixo, sem repetir fotos entre seções:
  - Hero: **vídeo** `originals/video/IMG_4963.MOV` (fora do Git: 125 MB). A foto `SaveClip.App_583103528…` fica por baixo apenas como fallback.
  - Sobre: `IMG_0370.png` (retrato recortado, jaqueta azul).
  - Experiências (galeria única): `663189702`, `584279306`, `655413791`, `583103528` (antiga foto do hero), `655228562`.
  - Mídia/Presskit: capa com `655228562` (o artista na cabine, foto inteira, enquadrada nele) — repetida da galeria Experiências a pedido do cliente. O retrato recortado `@guilhermedsgn - EDER PRESSKIT-62…png` não é mais usado no site.
  - Contrate: `IMG_0087.JPG` recortado (roupa preta) → `assets/cutouts/IMG_0087-recorte.png`, gerado por `scripts/cutout.py` (modelo de cor do fundo + GrabCut + alpha matting + descontaminação de cor; sem IA generativa, sem retoque). A marca d'água fazia parte do fundo removido.
  - `SaveClip.App_655413791… (1).jpg` é duplicata byte a byte → descartada.
- Não retocar rostos, roupas, acessórios ou cores. Movimento sempre da foto inteira (escala/translação), nunca deformação.

## Identidade
- **Logo oficial ainda não recebido.** Em uso: assinatura tipográfica provisória (`components/Signature.tsx`: “EDER” condensado + “Noronha” serifado itálico) e favicon monograma “EN” (`public/favicon.svg`).
- Ao receber o logo: criar versões azul, branca, monocromática e reduzida (favicon), substituir `Signature` e os ícones em `public/`.

## Movimento
- GSAP + ScrollTrigger (`lib/gsap.ts`). Sempre envolver animações em `gsap.matchMedia()` com `(prefers-reduced-motion: no-preference)`; em movimento reduzido o site é estável e completo.
- **First Dive**: ≤ 1,2 s, sem porcentagem, barra ou espera artificial; fallback CSS esconde a camada se o JS falhar.
- **Hero**: a mídia fica numa camada `position: fixed` recortada pelo `clip-path: inset(0)` do próprio hero — parece parada enquanto a seção Sobre sobe por cima com borda em onda (máscara orgânica). **Não usar pin do ScrollTrigger aqui**: no iOS Safari a camada fixada ficava presa atrás das seções seguintes. Parallax de cursor apenas com `pointer: fine`.
- **Vídeo do hero**: `scripts/optimize-video.mjs` converte HDR (HLG/BT.2020) → SDR BT.709 com tone mapping *mobius*, 30 fps, sem áudio, loop com fusão de 0,8 s; versões desktop 16:9 e mobile 9:16, em MP4/H.264 (Safari/iOS) e WebM/VP9 (Chrome/Android). O componente escolhe formato e enquadramento, só toca com o hero visível, entra em fade ao começar e, se não tocar (autoplay bloqueado, modo economia, movimento reduzido), a foto permanece.
- **Scroll Reveal** (adaptação do React Bits): palavras com piso de opacidade (≥ 0,24) e desfoque leve para manter a leitura.
- **Menu móvel**: adaptação do Staggered Menu do React Bits — camadas escalonadas, Escape fecha, foco preso no painel, `inert` no conteúdo, foco volta ao botão.
- Não definir `transform` em CSS em elementos que o GSAP move com `xPercent/yPercent` (o GSAP soma os valores).

## Acessibilidade e desempenho
- Foco visível, link “Pular para o conteúdo”, alvos ≥ 44 px, `alt` descritivo sem inventar contexto.
- Hero com `fetchpriority="high"` + preload; demais imagens com `loading="lazy"` e `srcset`.
- Players do YouTube só montam após clique (`youtube-nocookie`), com link direto e foco devolvido ao fechar. Nada de autoplay ao entrar ou rolar.
- Sem rolagem horizontal da página em nenhuma largura (testado de 320 a 1920 px).

## Fluxo de trabalho
1. `npm install`
2. `npm run dev` para desenvolver.
3. `npm run build` → build nativo do Next.js em `.next/` (Vercel). `npm run build:static` → export estático em `out/` (testes e hospedagem estática). Não configurar `outputDirectory: "out"` nem `output: "export"` fixo: quebra o deploy na Vercel (`routes-manifest.json` não encontrado).
4. `npm test` → Playwright (site exportado + HTML autônomo). Rode `npm run build:static` e `npm run standalone` antes.
5. `npm run standalone` → `dist/eder-noronha.html` (tudo embutido).
- Validar sempre em 1440×900, 768×1024, 390×844 e 320×720.
