# Havaianas — Results Concept 001

**O verão não tem fim.** Experiência digital conceito, independente e **não oficial**, criada como peça de portfólio da Results.ag. Não tem vínculo comercial com a Havaianas ou a Alpargatas.

## Como abrir

1. Extraia `havaianas-results-concept-001.zip`.
2. Dê dois cliques em `havaianas-concept/index.html`.

Funciona direto pelo protocolo `file://`, sem instalar nada, sem servidor e sem internet: GSAP, fontes e imagens são locais e com caminhos relativos. Não há `fetch`, módulos ES nem recursos externos.

### Executar com servidor local (opcional)

```bash
cd havaianas-concept
python3 -m http.server 8080   # ou: npx serve .
# abra http://localhost:8080
```

## Publicar na Vercel

O projeto é estático, sem build.

- **Pelo painel:** New Project → importe o repositório → *Framework Preset: Other* → *Root Directory:* `havaianas-concept` → sem comando de build → Deploy.
- **Pela CLI:** `cd havaianas-concept && npx vercel --prod` (aceite as opções padrão; não há build).

Recomendado antes de publicar: ativar cache longo para `assets/` e `vendor/` (a Vercel já comprime com gzip/brotli).

## Estrutura

```
havaianas-concept/
├── index.html
├── css/  style.css (base + layout estático) · animations.css (estados com movimento) · responsive.css
├── js/   performance.js · hero.js · color-selector.js · scroll-effects.js · main.js
├── assets/ hero · products · collections · details · lifestyle · textures · closing · branding
│         (backgrounds/ e history/ estão vazias, reservadas para os materiais oficiais — ver ASSETS.md)
├── vendor/ gsap.min.js + ScrollTrigger.min.js (3.15.1) · fonts/ (Archivo, Inter Tight — SIL OFL)
├── references/ pranchas de direção de arte (WebP, só referência — não usadas na página)
├── README.md · ASSETS.md · TESTES.md
```

## Seções

| # | Seção | O que acontece |
|---|---|---|
| 01 | Hero | Praia em camadas (fundo, luz, areia de primeiro plano, palmeira), sandália flutuando, resposta ao cursor/toque, sombra que acompanha a altura. |
| — | Transição | O mar sobe, a areia cobre a tela e vira o chão do configurador; o produto atravessa a transição e pousa no configurador (troca de elemento com diferença ≤ 1px). Rolagem nativa (CSS `sticky`). |
| 02 | Encontre sua cor | 5 cores, mesma imagem-base. Inclinação + elevação, a cor "lava" o produto por máscara diagonal, a atmosfera nova se expande a partir do produto, palavra gigante da cor atrás. Teclado (setas/Home/End), toque, cliques rápidos sem acumular. |
| 03 | O Brasil que você leva nos pés | 6 cenas (praia, cidade, cotidiano, cultura, lazer, estilo de vida) em trilho horizontal guiado pelo scroll vertical; carrossel nativo com scroll-snap quando o modo não comporta. |
| 04 | Explore as coleções | Carrossel nativo: setas, arraste com mouse, deslize no toque, teclado, abas. Brasil (fotos reais), Top / Slim / Estampadas (ilustrações marcadas como provisórias). |
| 05 | Cada detalhe importa | "Câmera macro" fixa que aproxima de 4 detalhes visíveis na foto (bandeira, logotipo na palmilha, textura, filetes laterais). Sem afirmações técnicas de material. |
| 06 | Uma história brasileira | Linha do tempo 1962 · 1994 · 1998 · Hoje. |
| 07 | Encerramento | A mesma praia do hero ao pôr do sol (o verão "não acaba", fecha o ciclo) + assinatura RESULTS® — CONCEPT 001 e aviso de projeto não oficial. |

## Modos de experiência

| Modo | O que tem |
|---|---|
| **Completo** | Parallax, flutuação, cursor complementar, tilt 3D, transições cinematográficas, trilho horizontal, câmera macro. |
| **Reduzido** | Menos camadas animadas (sem palmeira/areia em parallax), flutuação e tilt com metade da intensidade, sem cursor complementar, transição de atmosfera por fade; no celular o trilho horizontal vira carrossel nativo. |
| **Estático** | Layout completo e bonito, sem animação contínua, cursor nativo, troca de cor instantânea (produto + ambiente), carrosséis funcionando. |

**Escolha automática** (`js/performance.js`): manual salvo > `prefers-reduced-motion` (→ estático) > `Save-Data` (→ estático) > aparelho (≤2 núcleos ou ≤2 GB → reduzido; toque com ≤4 núcleos ou ≤3 GB → reduzido) > completo.
Depois, um monitor mede os frames **apenas enquanto há movimento** (scroll, cursor sobre o produto, troca de cor) em janelas de 2 s; duas janelas ruins seguidas rebaixam um nível. Ele nunca sobe sozinho, para evitar alternância.

**Forçar um modo:**
- Botão **Efeitos** no header e no rodapé (ciclo completo → reduzido → estático; fica salvo no navegador).
- Pela URL: `index.html?fx=static` (ou `full`, `reduced`).
- Se o GSAP não carregar ou o JavaScript estiver desligado, o site abre no layout estático, com todo o conteúdo visível.

## Como personalizar

**Trocar imagens:** substitua o arquivo mantendo nome e proporção (ver ASSETS.md). Os produtos do configurador precisam ter **a mesma caixa (597×913, e 400×612 na versão `-sm`), a mesma origem e a mesma máscara**; é isso que garante troca sem deslocamento. Nas cenas de Brasilidades, cada `<figure data-slot="...">` é o ponto de troca: coloque um `<img>` com `object-fit: cover` no lugar da composição gráfica.

**Cores das variações:** em `index.html`, cada `.sw` tem `data-color` e `style="--sw:#..."` (cor da bolinha). A atmosfera de cada cor está em `css/style.css` (`.atmos--yellow`, `.atmos--green`…), as cores de texto em `.config[data-color="..."]`, e nomes/contraste do header em `js/color-selector.js` (`NAMES`, `TONE`). Para adicionar uma cor: imagem `assets/products/product-NOME.webp` + `-sm`, botão `.sw`, bloco `.atmos--NOME`, regra `.config[data-color="NOME"]` e entradas em `COLORS/NAMES/TONE`.

**Paleta da campanha:** variáveis no topo de `css/style.css` (`--yellow #FFDA35`, `--blue #0079CE`, `--green #009E65`, `--red #F34B36`, `--sand #FFF5E3`, `--deep #083D2E`). São referências deste conceito, não a paleta institucional da marca.

**Textos:** todos estão no `index.html`, em HTML simples (títulos usam `<span class="line"><span>…</span></span>` por linha, para a revelação por máscara).

**Animações:**
- Intensidade do produto: `SETTINGS` em `js/hero.js` (flutuação em px, tilt em graus, deslocamento, escala no hover, suavização).
- Troca de cor: durações em `js/color-selector.js` (`kick`, `swapImages`, `swapAtmos`, `word`).
- Scroll: `js/scroll-effects.js` (uma função por seção; `SWAP_AT` define o ponto em que o produto do hero vira o do configurador). Altura do percurso hero→configurador: `.fx-on .journey{height:…}` em `css/animations.css`.

## Tecnologias

HTML5, CSS3 (custom properties, `sticky`, `clip-path`, `mask-image`, `svh`), JavaScript vanilla, GSAP 3.15.1 + ScrollTrigger (locais; licença GSAP "Standard No Charge" — gsap.com/standard-license), SVG inline (logotipo vetorizado, ondas, padrões), fontes Archivo e Inter Tight (SIL Open Font License 1.1, em `vendor/fonts`). Sem frameworks, sem WebGL, sem vídeo.

## Limitações conhecidas

- **Rotação**: é uma inclinação 3D simulada (CSS `perspective` + `rotateX/Y`) sobre uma foto. Não é um modelo 360°. Para 360° real seriam necessárias ~24–36 fotos por cor em giro de prato (mesma luz e distância) ou um modelo 3D (glTF) por cor.
- **Resolução dos produtos**: a imagem-base tem ~400×610 px nativos (ampliada 1,5× com nitidez). Em telas retina grandes fica levemente macia. Ver ASSETS.md.
- **Cores**: as variações verde/azul/rosa/vermelho são recolorações seletivas da foto amarela, calibradas pelos tons das sandálias reais da mesma foto. A logo da tira foi convertida de azul-marinho para branco (como no produto real dessas cores); bandeira preservada. Devem ser trocadas por fotos oficiais antes de qualquer uso público.
- **História**: o site oficial não pôde ser acessado deste ambiente. As datas usadas aparecem em várias fontes públicas: 1962 (lançamento pela Alpargatas, inspiração na *zōri*), 1994 (linha Top, cor única), 1998 (bandeira do Brasil nas tiras, ano da Copa da França). Fontes consultadas: Wikipedia ("Havaianas"), História do Mundo ("História das Havaianas"), estudo de caso *Havaianas and Internationalization of a Brazilian Brand* (Univ. of Illinois). **Validar com a marca antes de publicar.**
- O modo trilho horizontal usa *pin* do ScrollTrigger (scroll continua nativo); em celulares fracos vira carrossel com scroll-snap.
- Safari/iOS, Firefox e Edge não puderam ser testados neste ambiente (ver TESTES.md).
