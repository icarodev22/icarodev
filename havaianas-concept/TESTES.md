# TESTES — o que foi executado de verdade

Ambiente: Chromium (Playwright) headless em Linux; Lighthouse 12 com o mesmo Chromium. Data: 07/12/2026.
Todos os testes abaixo foram **executados**; os que não puderam ser executados estão na última seção.

## Abertura por `file://`

| Teste | Resultado |
|---|---|
| Abrir `index.html` direto do disco | ✅ sem erros no console, sem requisições falhas |
| Fontes locais via `file://` | ✅ Archivo e Inter Tight `loaded`. O `<link rel=preload>` de fonte com `crossorigin` falhava por CORS em `file://` e foi removido |
| GSAP bloqueado (simulando falha da biblioteca) | ✅ cai para o modo estático, conteúdo visível, troca de cor funciona |
| JavaScript desligado | ✅ página completa no layout estático (6.602 px de altura em 1440×900) |

## Responsividade e overflow horizontal

Varredura da página inteira (scroll de 600 em 600 px) medindo `scrollWidth`:
320, 360, 390, 430, 600, 768, 834, 1024, 1280, 1440, 1920, 2560, 3440 px → ✅ **nenhum overflow** em nenhuma largura.
Capturas revisadas visualmente: 1440×900, 1920×1080, 820×1180 (tablet), iPhone 13 (emulado, 390×664 úteis) e modo estático 1440×900.

Correções feitas a partir das capturas: produto cobrindo texto no celular (hero e configurador), palavra gigante da cor sobre o título, câmera macro invadindo o texto, título final sobre o brilho do sol, ondas da transição cortadas à direita (`svg{max-width:100%}`), produto da cena "Cidade" fora do centro (GSAP sobrescrevendo `translateX(-50%)`), moldura dos detalhes sem altura no celular.

## Configurador de cores

| Teste | Resultado |
|---|---|
| As 5 cores, uma a uma | ✅ retângulo do produto idêntico em todas: `778,108,459,702` (1440×900) e `111,288,166,254` (iPhone 13) |
| 7 cliques com 70 ms de intervalo | ✅ sem acúmulo; estado final consistente (1 imagem ativa, 1 atmosfera ativa), sem erros |
| Teclado (Tab até o grupo, setas) | ✅ seleciona e move o foco (`radiogroup`, `aria-checked`) |
| Modo estático | ✅ troca instantânea de produto e ambiente |
| Pré-carregamento | ✅ as variações são baixadas e decodificadas após o `load` |

## Transição hero → configurador

Comparação do produto do hero (em voo) com o do configurador no ponto de troca:

| Viewport | Hero | Configurador |
|---|---|---|
| 1440×900 | 769,96,478,715 | 768,96,478,715 |
| 1920×1080 | 1026,117,574,857 | 1025,116,574,857 |
| 820×1180 | 418,545,369,551 | 418,545,369,551 |
| iPhone 13 | 107,280,173,259 | 108,280,173,259 |

✅ diferença máxima de 1 px → troca invisível.

## Desempenho e modos

| Teste | Resultado |
|---|---|
| CPU 20× mais lenta (CDP) + scroll e cursor | ✅ rebaixamento automático `full → reduced`, sem voltar (sem alternância) |
| `prefers-reduced-motion: reduce` | ✅ inicia em `static` |
| Botão Efeitos | ✅ ciclo completo → reduzido → estático → completo, reconstruindo as animações sem erro |
| Lighthouse desktop (servidor local) | Desempenho **99** · Acessibilidade **100** · Boas práticas **100** · FCP 0,5 s · LCP 1,0 s · TBT 10 ms · CLS 0,012 |
| Lighthouse mobile (4G lento simulado, servidor sem gzip) | Desempenho **82** · Acessibilidade **100** · Boas práticas 96 · FCP 2,3 s · LCP 4,5 s · TBT 50 ms · CLS 0,013 |

Otimizações feitas a partir do Lighthouse: produto visível já na primeira pintura (antes a abertura escondia o LCP), `srcset` 400/597 px para o produto, recompressão WebP, remoção de fonte não usada, favicon inline, nome acessível do botão de efeitos, contraste dos rótulos das cenas.
"Boas práticas 96" no mobile e as recomendações de cache/compressão/minificação dependem do servidor de hospedagem (a Vercel resolve compressão; cache longo é configuração).

## Navegação

| Teste | Resultado |
|---|---|
| Ordem de Tab | ✅ pular para conteúdo → logo → menu → Efeitos → CTA → cores → cenas → coleções |
| Foco num botão de cor antes da transição | ✅ a página rola até o configurador |
| Link "Explore" (`#cores`) | ✅ leva ao estado final do configurador dentro do palco fixo |
| Carrossel de coleções: 2× "próximo" | ✅ 03/04 Slim |
| Carrossel: arraste de 300 px com mouse | ✅ avança para Estampadas |
| Menu móvel | ✅ abre/fecha, `Esc` fecha e devolve o foco |
| Links quebrados / arquivos ausentes | ✅ nenhuma requisição falha nas varreduras |

## Não executado (limitação do ambiente)

- **Safari / iOS real, Firefox, Edge e Android real**: só o Chromium está disponível aqui. O código evita APIs exclusivas (usa `-webkit-mask-image` junto de `mask-image`, `svh` com fallback em `vh`, `color-mix` só em detalhes do botão). Recomendo validar em Safari iOS e Firefox antes da gravação.
- **Conexão lenta real**: apenas a simulação do Lighthouse.
- **Gravação de tela 60 fps**: não medida em hardware real.
