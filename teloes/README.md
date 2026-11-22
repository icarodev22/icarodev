# Grupo Telões & Cia — site institucional

Site estático (HTML + CSS + JavaScript, sem build e sem dependências em produção).

## Como abrir

- **Rápido:** dê dois cliques em `index.html`.
- **Recomendado (mais fiel à hospedagem):** na pasta do projeto, rode
  ```bash
  python3 -m http.server 8080
  ```
  e acesse `http://localhost:8080/`.
- **Publicar:** envie a pasta inteira para qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, cPanel…).

Parâmetros úteis no endereço:
- `?revisao`: mostra um painel com o conteúdo que ainda falta preencher.
- `?semabertura`: pula a abertura LED.
- `#apresentacao`: abre direto o modo Apresentação Comercial.
- `#video/<id>`: abre um vídeo específico (ex.: `#video/corrida-pink-01`).

## Estrutura

```
index.html
apresentacao-teloes.pdf          PDF da apresentação comercial (8 slides)
assets/
  css/site.css                   estilos e sistema de movimento
  fonts/                         Archivo, Source Serif 4 e IBM Plex Mono (locais, licença OFL)
  img/logo/                      assinatura T&C (extraída do vídeo institucional)
  qr/                            QR codes do PDF
  js/
    dados.js                     ← TODO o conteúdo do site (eventos, fotos, vídeos, motions, contato)
    movimento.js                 revelação na rolagem, parallax e transições
    abertura.js                  LED Reveal
    fundo.js                     Background Tech Flow
    player.js                    player + vitrine de Vídeos e Motions
    site.js                      header, menu, galeria, história, contato
    apresentacao.js              modo Apresentação Comercial
  institucional/bastidores/      vídeo de bastidores (só em Nossa História)
  producoes/<evento>/
    fotos/                       só fotografias → Produções realizadas
    videos/                      só vídeos      → Vídeos
    motions/                     só motions     → Motions
scripts/
  preparar_midias.py             gera tamanhos responsivos, capas e logo a partir dos originais
  gerar_qr.py                    gera os QR codes (pip install segno)
  gerar_pdf.js                   gera o PDF da apresentação (Playwright)
  validar.js                     testes automáticos (Playwright)
previa/                          capturas de tela
```

## Separação das mídias

Cada arquivo está ligado a **um evento** e a **um tipo**, em `assets/js/dados.js`:

| Área | Conteúdo | Eventos |
|---|---|---|
| Produções realizadas | 10 fotografias | Multiverso Verisure (4), Seleção Pharmapele 2026 (3), Conexão Fuiali (3) |
| Vídeos | 3 vídeos | 3º Congresso Estadual das APAEs/PE, Corrida Pink 2026, evento sem nome confirmado |
| Motions | nenhum arquivo recebido | estrutura pronta, mostra "Em breve." |
| Nossa História | vídeo de bastidores | institucional |

Os nomes dos eventos foram **transcritos das peças visíveis** nas fotos e nos vídeos (painéis, telões e cenografia). Nenhum nome foi inventado.

### Como adicionar conteúdo

1. Coloque o arquivo em `assets/producoes/<evento>/<fotos|videos|motions>/`.
2. Fotos: rode `python3 scripts/preparar_midias.py <pasta_fotos> <pasta_videos>` (depois de acrescentar o arquivo ao mapeamento no topo do script) ou exporte manualmente as larguras 480/960/original.
3. Vídeos e motions: deixe `<id>.mp4`, `<id>-capa.jpg` e `<id>-mini.jpg` na pasta e acrescente uma entrada em `dados.js`:
   ```js
   { id: "abertura-01", evento: "selecao-pharmapele-2026",
     pasta: "assets/producoes/selecao-pharmapele-2026/motions",
     w: 1920, h: 1080, duracao: 12, loop: true, audio: false }
   ```
   O formato (16:9, 9:16, 1:1 ou painel especial) é calculado a partir de `w`/`h`, e a proporção original é sempre preservada.
4. Para atualizar o PDF: `node scripts/gerar_pdf.js http://localhost:8080/ apresentacao-teloes.pdf`.

## O que foi implementado

- **LED Reveal:** módulos de painel acendem por regiões, a assinatura T&C aparece e os módulos se abrem sobre o Hero. Dura 2 s, roda uma vez por sessão e tem botão "Pular abertura" (ou Esc). Se o script falhar, a camada some sozinha em 3,2 s. Não roda com `prefers-reduced-motion`.
- **Tech Flow:** linhas finas azul/ciano que seguem o traço da assinatura, sobre uma malha de módulos. Os pontos de luz correm sobre as linhas, sem partículas soltas. Roda a 30 fps no desktop e 15 fps no mobile, pausa quando a aba fica oculta ou quando uma visualização em tela cheia está aberta, e vira um quadro estático com movimento reduzido.
- **Cinematic scroll:** as fotos principais aparecem com clip-path e escala; as secundárias, com opacidade e deslocamento; os títulos sobem por linha, com máscara. Há parallax leve, só no desktop e só em elementos visíveis. A página não sequestra a rolagem.
- **Hero:** usa foto real (Multiverso Verisure) com deslocamento sutil de mouse no desktop e composição estável no mobile. Tem dois caminhos ("Conhecer a T&C" e "Explorar produções") e emenda na seção Nossa História por sobreposição, sem corte seco.
- **Nossa História:** capa cinematográfica (quadro original nítido sobre um fundo ambiente). Ao clicar, a área se expande e o vídeo toca com controles e tela cheia, na proporção original.
- **Produções:** cada evento tem uma composição assimétrica própria. Ao passar o mouse, aparecem o nome do evento e a posição da foto. A visualização imersiva troca as fotos com máscara e avança de um evento para o outro sem fechar (teclado, toque, miniaturas, PgUp/PgDn). No mobile, cada evento vira um carrossel com scroll-snap e indicadores discretos, sem setas.
- **Vídeos e Motions:** player principal com seletor horizontal de eventos e miniaturas. O arquivo só é baixado no play. Há reprodução/pausa, barra de posição, som, tela cheia, aviso de carregamento e erro com botão "Tentar novamente". Só um vídeo toca por vez em todo o site.
- **Header:** diminui e ganha fundo translúcido na rolagem, indica a seção ativa, some ao descer e volta ao subir. No mobile, o menu ocupa a tela, abre na vertical com itens em sequência, fecha ao escolher uma seção, prende o foco e fecha com Esc.
- **Transições:** varredura de painel (máscara + linha de luz) ao entrar e sair da apresentação, máscara expandindo a partir da foto clicada na galeria, e máscara com deslocamento na troca de vídeo. Nenhuma tela de loading.
- **Apresentação comercial:** 8 slides compostos de forma independente. A transição usa módulos de LED em diagonal. Funciona com teclado (← → espaço PgUp PgDn Home End F Esc), toque, barra de progresso, tela cheia e botão "Voltar ao site". "Exportar PDF" abre a impressão do navegador. O campo "Preparado para" é editável e fica salvo no navegador.
- **Contato:** fundo em degradê do azul-marinho ao azul institucional, assinatura em destaque e botão de contorno fino com seta integrada.
- **Sistema de movimento** (`site.css`, topo): microinterações de 200 ms, textos de 480 ms, fotos de 760 ms e transições de visualização de 560 ms, com curvas sem efeito elástico. As animações usam só transform, opacity e clip-path.
- **GSAP:** não foi usado. Tudo funciona com IntersectionObserver, transições CSS e Web Animations nativos, sem dependências externas.

## Validação

O script `node scripts/validar.js http://localhost:8080/ validacao/ [axe.min.js]` passou em **49 de 49 verificações**, entre elas:
abertura (duração, uma vez por sessão, pular), header, seção ativa, separação das mídias, galeria imersiva, troca de evento, play, pausa do vídeo anterior, link direto, apresentação, CLS 0,000, LCP local de 132 ms, axe-core WCAG 2 A/AA sem violações, menu mobile, carrossel com snap, ausência de rolagem horizontal, movimento reduzido e funcionamento sem JavaScript.

## Pendências — materiais que a T&C ainda precisa enviar

1. **Número de WhatsApp.** Enquanto ele não chega, o botão de contato aponta para o Instagram. Preencha `contato.whatsapp` e `whatsappExibicao` em `dados.js`.
2. **Texto institucional** de Nossa História (`empresa.historia`). Hoje a seção usa apenas as frases do próprio vídeo de bastidores.
3. **Nome oficial do evento** do vídeo `video-01` (Fenacon/Sergipe aparecem nas imagens, mas o nome do evento não). Hoje ele aparece como "Nome a confirmar".
4. **Arquivos de motion**, com o evento de cada um.
5. **Fotos de montagem**, para a narrativa preparação → operação → entrega. Nenhuma foi recebida, então a narrativa não foi criada.
6. **Logo oficial em vetor (SVG).** A atual foi extraída do quadro final do vídeo institucional.
7. **Códigos de cor oficiais** (manual da marca), para confirmar os tons usados.
8. **Confirmação** da lista de Soluções e dos nomes de eventos transcritos.
9. **Endereço público do site** (`siteUrl`), para que os links e QR codes do PDF abram cada vídeo. Hoje eles apontam para o Instagram.
10. A **prévia HTML da aba Vídeos** citada no briefing não veio nos anexos. A aba segue o conceito descrito: player principal, seletor de eventos e vídeos associados.
