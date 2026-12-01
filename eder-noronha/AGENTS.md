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
| `--sky` | `#BBDCE8` | Open Performance, halos dos retratos, destaques em fundo escuro |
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
- Vídeos: `LB9kG_nRxTM` e `pOR49ChSOf8`. Títulos oficiais não puderam ser confirmados → “Vídeo 01” / “Vídeo 02”. Se forem confirmados, atualizar `lib/content.ts`.

## Fotografias
- **Originais em `originals/` nunca são editados.** Derivados web (WebP, várias larguras) são gerados por `npm run images` (`scripts/optimize-images.mjs`) em `public/img/` e listados em `lib/media-manifest.json`.
- Uso fixo, sem repetir fotos entre seções:
  - Hero: `SaveClip.App_583103528…` (lancha em ângulo aberto).
  - Sobre: `IMG_0370.png` (retrato recortado, jaqueta azul).
  - Experiências (galeria única): `663189702`, `584279306`, `655413791`, `655228562`.
  - Contrate: `@guilhermedsgn - EDER PRESSKIT-62…png` (retrato recortado).
  - `SaveClip.App_655413791… (1).jpg` é duplicata byte a byte → descartada.
  - `IMG_0087.JPG` tem marca d'água de terceiros → preservada só nos originais.
- Não retocar rostos, roupas, acessórios ou cores. Movimento sempre da foto inteira (escala/translação), nunca deformação.

## Identidade
- **Logo oficial ainda não recebido.** Em uso: assinatura tipográfica provisória (`components/Signature.tsx`: “EDER” condensado + “Noronha” serifado itálico) e favicon monograma “EN” (`public/favicon.svg`).
- Ao receber o logo: criar versões azul, branca, monocromática e reduzida (favicon), substituir `Signature` e os ícones em `public/`.

## Movimento
- GSAP + ScrollTrigger (`lib/gsap.ts`). Sempre envolver animações em `gsap.matchMedia()` com `(prefers-reduced-motion: no-preference)`; em movimento reduzido o site é estável e completo.
- **First Dive**: ≤ 1,2 s, sem porcentagem, barra ou espera artificial; fallback CSS esconde a camada se o JS falhar.
- **Hero**: pin curto com `pinSpacing: false`; a seção Sobre sobe por cima com borda em onda (máscara orgânica). Parallax de cursor apenas com `pointer: fine`.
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
3. `npm run build` → export estático em `out/` (Vercel).
4. `npm test` → Playwright (site exportado + HTML autônomo). Rode `npm run build` e `npm run standalone` antes.
5. `npm run standalone` → `dist/eder-noronha.html` (tudo embutido).
- Validar sempre em 1440×900, 768×1024, 390×844 e 320×720.
