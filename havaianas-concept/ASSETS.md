# ASSETS — origem, estado e o que substituir

Legenda: ✅ ok para apresentação de portfólio · ⚠️ provisório (substituir antes de publicar) · ⛔ ausente (estrutura pronta, falta o material)

## Materiais recebidos e diagnóstico

| Material | Diagnóstico |
|---|---|
| Kit ZIP `public/assets/products/*.png` | 184×226 px e saturação exagerada: **resolução insuficiente**. Não usados. |
| Kit `hero/desktop.webp` (1672×941), `hero/mobile.webp` (522×928) | Cenário conceitual gerado digitalmente. Usados como base do hero e do encerramento. Abaixo de 1920 px. |
| Kit `hero/shadow.png` | Substituído por sombra em CSS (mais leve, acompanha o movimento). |
| Kit `textures/*`, `details/sole.webp`, `closing/sunset.webp` | Recortes das pranchas, 95–158 px de altura e com texto embutido. **Inutilizáveis** como fotografia; substituídos por derivados do cenário do hero e por recortes das fotos de produto. |
| Kit `references/concept-2…7.png` | Pranchas de direção de arte. Usadas só como referência (convertidas para WebP em `references/`). Nenhuma prancha é usada como fundo. |
| Fotos enviadas na conversa (5 sandálias: vista angular, vista de cima, vista 3/4 recortada) | Melhor material disponível (~300–400 px de largura por sandália). Fonte da imagem-base e das fotos de coleção/detalhe. |
| Logotipo enviado (`havaianas-wordmark-original.png`, 500×101) | Vetorizado para SVG inline (`havaianas-wordmark.svg`). Substituir pelo vetor oficial. |

## Inventário final

| Arquivo | Origem / processamento | Estado |
|---|---|---|
| `products/product-{cor}.webp` (597×913) e `-sm` (400×612) | Imagem-base = sandália amarela da foto angular enviada. Verde/azul/rosa/vermelho = **recoloração seletiva** em LAB só do material (sombras e textura preservadas), calibrada pelo tom médio das sandálias reais da mesma foto; bandeira mantida original; logo da tira azul-marinho → branco nas cores não amarelas. Mesma caixa, mesma máscara. Ampliação de 1,5× + nitidez. | ⚠️ Substituir por fotos oficiais em alta (≥1600 px de altura), **todas com o mesmo enquadramento** |
| `hero/hero-bg-*.webp` | Cenário do kit com a palmeira removida (para virar camada própria) | ⚠️ conceitual gerado; ideal ≥2560 px |
| `hero/hero-palm-*.webp` | Palmeira recortada do próprio cenário (camada de primeiro plano) | ⚠️ |
| `hero/hero-sand-*.webp` | Faixa de areia do cenário com borda ondulada transparente (camada de profundidade) | ⚠️ |
| `closing/closing-sunset-*.webp` | **O mesmo cenário do hero** regradado digitalmente para pôr do sol (céu, sol e reflexo sintéticos) | ⚠️ conceitual; substituir por foto real de pôr do sol se desejado |
| `collections/top-{cor}.webp` | Fotos reais (vista de cima) enviadas, recortadas individualmente | ✅ portfólio · ⚠️ resolução |
| `collections/real34-{yellow,blue,pink}.webp`, `details/detail-base-yellow.webp` | Fotos reais (vista 3/4) enviadas, recortadas | ✅ portfólio · ⚠️ resolução |
| `lifestyle/lifestyle-praia.webp` | Recorte do cenário do hero | ⚠️ |
| `textures/texture-sand.webp` | Recorte da areia do cenário do hero (borda da onda de areia) | ⚠️ |
| `textures/texture-pool.webp` | Textura procedural de água (gerada por código, não é foto) | ✅ |
| Padrão de calçada em ondas, bandeira geométrica, sol, ilustrações de Top/Slim/Estampadas | SVG/CSS desenhados no código | ✅ como gráfico · ⚠️ as ilustrações de coleção têm o selo "Ilustração · foto oficial pendente" |
| `branding/havaianas-wordmark.svg` | Vetorização automática do PNG enviado | ⚠️ trocar pelo vetor oficial (o `<symbol id="logo">` no topo do `index.html` é o único ponto de troca) |

## Materiais ausentes (estrutura pronta)

| Necessário | Onde entra | Especificação sugerida |
|---|---|---|
| Fotos oficiais do modelo nas 5 cores, **mesmo ângulo/luz/câmera** | `assets/products/` | PNG/WebP com alfa, 1600–2000 px de altura, mesma caixa e mesmo ponto de origem |
| Fotos das linhas **Top, Slim, Estampadas** | `.col--top/.col--slim/.col--estampadas .col__visual` | Recorte com alfa ou foto still em fundo de cor |
| Fotografia lifestyle (praia, cidade, cotidiano, cultura, lazer, estilo de vida) | `<figure data-slot="lifestyle/...">` em Brasilidades | 1600×1100+, WebP, luz natural |
| Fotos macro (bandeira, palmilha, textura, filetes) | `.det__frame` (ou trocar a câmera macro por imagens dedicadas) | 2000 px+ |
| Acervo histórico oficial (anúncios, embalagens, fotos de época) | `.era__art` em `#marca`, pasta `assets/history/` | Somente material oficial/licenciado; **nunca imagem gerada apresentada como documento** |
| Vetor oficial do logotipo | `<symbol id="logo">` | SVG |
| Para rotação 360° real (opcional) | — | 24–36 fotos por cor em prato giratório, ou modelo glTF por cor |

## Fontes

Archivo e Inter Tight — SIL Open Font License 1.1 (licenças em `vendor/fonts/`). Uso livre, inclusive comercial.
