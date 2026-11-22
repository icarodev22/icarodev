# Grupo Telões & Cia — site institucional

Site estático em HTML, CSS e JavaScript puro. Não precisa de build e não usa dependências externas em produção.

## Como abrir

- **Rápido:** dê dois cliques em `index.html`.
- **Recomendado (mais próximo de um servidor real):** dentro da pasta do projeto, rode
  ```bash
  python3 -m http.server 8080
  ```
  e acesse `http://localhost:8080/`.
- **Publicar:** envie a pasta inteira para uma hospedagem de arquivos estáticos.

Parâmetros úteis no endereço:

| Parâmetro | Efeito |
|---|---|
| `?revisao` | Mostra a lista do conteúdo que ainda falta. |
| `?semabertura` | Pula a abertura LED. |
| `#apresentacao` | Abre direto a apresentação comercial. |
| `#video/<id>` e `#motion/<id>` | Abrem um vídeo ou motion específico. |

## Regra de mídia (definitiva)

**Vídeos são vídeos, fotografias são fotografias e artes são artes.**
- Nenhuma imagem do site, da apresentação ou do PDF é gerada a partir de arquivos de vídeo. Não há frames, capas, miniaturas nem fundos extraídos de MP4.
- Antes do play, os players carregam só os metadados e mostram **o próprio vídeo** parado. A galeria de motions também exibe o próprio motion.
- Removi o que vinha de vídeo:
  - as 8 capas e miniaturas;
  - os 3 fotogramas da equipe;
  - a assinatura antiga, que tinha sido recortada do vídeo de bastidores.
- A assinatura atual (`assets/identidade/`) foi recortada do selo T&C que aparece na faixa do Instagram de uma **fotografia** oficial. O vetor oficial continua pendente.
- Enquanto não chegam novos materiais, os espaços fixos reaproveitam **fotografias já existentes**, marcadas como `temporaria: true` em `dados.js`. Nesses espaços a foto aparece sem nome de evento, para não se passar por outra produção.

### Organização por categoria

```
assets/
  fotos/<evento>/          fotografias originais (480 / 960 / original)
  artes/                   artes e banners oficiais (vazio — aguardando material)
  videos/<evento>/         vídeos de eventos
  videos/institucional/    vídeo de bastidores (somente no Hero)
  motions/<evento>/        motions (vazio — aguardando material)
  identidade/              assinatura T&C (branca e azul)
```

### Trocar imagens temporárias

Em `assets/js/dados.js`:
- **Espaços fixos:** em `imagens.historia`, troque a linha por `{ foto: "<arquivo>" }` (uma foto cadastrada em `fotos`) ou por `{ arte: "assets/artes/arquivo.jpg", w: 1600, h: 1000, alt: "..." }`. Use `posicao` (por exemplo `"50% 40%"`) para ajustar o enquadramento.
- **Soluções:** troque a `foto` de cada grupo. Use `null` quando não houver imagem real daquele serviço.
- **Hero:** troque `hero.foto`.

## Direção visual (v3 — estrutura fluida)

- **Fundo escuro contínuo.** Por trás de tudo há linhas finas e lentas que seguem o traço da assinatura T&C. Os quadrados luminosos ficam reservados à abertura LED.
- **Superfícies azuis com bordas orgânicas.** Aparecem só em dois pontos: Soluções e Contato, cada uma com um recorte assimétrico próprio.
- **Sobreposições controladas.** A terceira fotografia de Nossa História avança sobre a superfície de Soluções, e a fotografia de Soluções ultrapassa o topo da superfície azul.
- **Bordas arredondadas.**
  - Fotografias: 20 a 32 px.
  - Players: 20 px.
  - Botões: formato pílula.
- **Vidro só onde faz sentido.** O efeito translúcido aparece no header flutuante, nos controles sobre vídeo e nos botões da janela de bastidores.
- **Uma curva de movimento.** Entradas e mudanças de estado usam `cubic-bezier(.22, 1, .36, 1)`, sem efeito elástico.

### Tipografia

Os títulos usam **Manrope** (pesos 500 e 600). Textos e interface usam **Inter** (pesos 400 a 600). As fontes estão em `assets/fonts/` e funcionam sem internet.

A escala é fluida, feita com `clamp()`:

| Elemento | Tamanho |
|---|---|
| Título do Hero | 32 a 60 px |
| Títulos de seção | 26 a 46 px |
| Serviços | 19 a 27 px |
| Texto | 15 a 17,5 px |
| Navegação | 14 px |

O espaçamento entre letras é de −0,03 a −0,04 em nos títulos e próximo de zero no texto. Não há rótulos repetidos acima dos títulos, numeração decorativa nem textos em caixa alta.

## Seções

1. **Hero THE STAGE + marco 20.000.** Fotografia real em moldura arredondada, com a janela do vídeo de bastidores integrada e a composição "Mais de / 20.000+ / eventos pelo Brasil." (texto editável em `hero.marco`, no `dados.js`).
   - **Impacto (cerca de 1,5 s):** logo após a abertura LED, ou já no início quando ela não roda, o número entra levemente ampliado, com revelação por máscara, e se acomoda na posição final. Um brilho azul discreto acompanha a entrada, e a luz do fundo reage.
   - Na sequência entram "Mais de", "eventos pelo Brasil.", a janela de bastidores, os botões e o header.
   - Não há contador de 0 a 20.000. A animação usa só transform, opacity e clip-path, sem filtros pesados.
   - O impacto se repete a cada carregamento completo da página, mas não com movimento reduzido. Sem JavaScript, a composição final aparece direto. Se o script falhar, uma salvaguarda revela tudo em 4,5 s.
   - O vídeo começa sozinho, sem som e em loop.
   - Há botões de play/pause e de som.
   - O movimento do cursor revela a janela, com interpolação suave e limites.
   - Ao rolar, o recorte se expande, o vídeo ganha destaque e a imagem recua para revelar a seção seguinte.
   - No mobile, a composição é própria, com o vídeo visível sem rolar.
2. **Nossa História.** Composição assimétrica com três fotografias reais (reaproveitadas temporariamente até chegarem fotos da equipe e da operação) e o texto distribuído entre as imagens.
3. **Soluções.** Seletor editorial sobre a superfície azul. Os grupos abaixo são propostas de navegação, não departamentos oficiais:
   - **Audiovisual:** painéis de LED, projeção, sonorização e iluminação.
   - **Estruturas:** estruturas para eventos, box truss, palco e mobiliário.
   - **Cenografia e stands:** cenografia, decoração, stands e projetos personalizados, com a frase da arte oficial "Um stand bem planejado posiciona sua marca.".
   - **Comunicação visual:** backdrops e totens.
   - **Projetos e suporte técnico:** assessoria técnica, projetos e informática. Como não há foto real desse serviço, o painel mostra a assinatura T&C em vez de uma foto emprestada de outro serviço.
   - A fotografia troca com uma máscara suave.
   - O serviço ativo ganha cor, peso e um pequeno indicador.
   - "Falar sobre…" leva ao contato já com o assunto preenchido.
4. **Produções realizadas.** Começa direto nas fotografias.
   - No desktop, a galeria corre na horizontal conforme a rolagem vertical, com profundidade discreta.
   - No mobile, cada evento é um carrossel com scroll snap.
   - "Ver produção" abre a visualização exclusiva daquele evento.
5. **Vídeos.** Sala de exibição minimalista, com seletor de eventos e player na proporção original (9:16 ganha composição própria). Ao lado, uma lista com os outros eventos (sem imagens extraídas dos vídeos).
6. **Motions.** Galeria de peças em proporção original, com player dedicado (loop, som, tela cheia). **A seção e o item de menu ficam ocultos enquanto não houver arquivos.** Ao cadastrar o primeiro motion, os dois aparecem sozinhos.
7. **Contato.** Superfície azul com recorte orgânico, assinatura, a chamada oficial "Solicite seu orçamento", o Instagram @teloeseciaoficial e o site www.teloesecia.com.br. O WhatsApp entra quando o número for confirmado.

A **apresentação comercial** (`#apresentacao` ou o link no header) tem 8 slides na nova identidade e exporta em PDF 16:9 (`apresentacao-teloes.pdf`).

## Separação das mídias

| Área | Conteúdo |
|---|---|
| Produções | 10 fotografias de 3 eventos: Multiverso Verisure, Seleção Pharmapele 2026, Conexão Fuiali |
| Vídeos | 3 vídeos: 3º Congresso Estadual das APAEs/PE, Corrida Pink 2026, evento sem nome confirmado |
| Motions | Nenhum arquivo recebido |
| Hero | Vídeo de bastidores (não se repete em outro lugar) |
| Nossa História | Três fotografias existentes reaproveitadas temporariamente (`imagens.historia`) |

Todo o conteúdo fica em `assets/js/dados.js`:
- O título do Hero é editável (`hero.titulo`, e `\n` quebra a linha).
- Cada arquivo está ligado a um evento e a um tipo de mídia.

### Adicionar um motion

1. Coloque `<id>.mp4` em `assets/motions/<evento>/` (sem capas: a galeria exibe o próprio motion).
2. Acrescente a entrada em `motions` no `dados.js`:
   ```js
   { id: "abertura-01", evento: "selecao-pharmapele-2026",
     pasta: "assets/motions/selecao-pharmapele-2026",
     w: 1920, h: 1080, duracao: 12, loop: true, audio: false }
   ```

### Atualizar o PDF

```bash
node scripts/gerar_pdf.js http://localhost:8080/ apresentacao-teloes.pdf
```

## Validação

O comando abaixo roda **71 verificações, e as 71 passam**:

```bash
node scripts/validar.js http://localhost:8080/ validacao/ [axe.min.js]
```

O que elas cobrem:
- **Abertura:** duração, exibição uma vez por sessão e botão de pular.
- **Hero:** impacto do 20.000 (início, fim sem resíduos, texto "Mais de 20.000 eventos pelo Brasil"), autoplay silencioso, loop, revelação pelo cursor, som, play/pause e expansão na rolagem.
- **Header e navegação:** comportamento do header e seção ativa.
- **Mídias:** separação entre fotos, vídeos e motions, e nenhuma imagem ou poster extraído de vídeo.
- **Nossa História e Soluções:** proporção das fotos e troca de foto na seleção.
- **Galeria horizontal:** avanço junto com a rolagem e liberação da rolagem depois dela.
- **Visualização de produção e vídeos:** reprodução, troca de vídeo e link direto.
- **Motions:** testados com um dado temporário (proporção, loop, abrir e fechar).
- **Apresentação.**
- **Desempenho:** CLS 0 e LCP local de cerca de 100 ms.
- **Acessibilidade:** axe-core WCAG 2 A/AA sem violações.
- **Mobile:** vídeo visível no Hero, menu, carrossel e ausência de rolagem horizontal.
- **Sem animação e sem JavaScript:** o site continua funcionando.

Revisei também as larguras 1440, 1280, 768, 390 e 360 px, sem rolagem horizontal em nenhuma.

## Materiais que ainda faltam

1. Número de **WhatsApp/telefone** e **e-mail** comercial (`contato` em `dados.js`). O telefone que aparece numa arte do Instagram não foi usado porque as capturas não chegaram para conferência.
2. **Texto institucional** oficial para Nossa História. O texto atual, curto, foi montado a partir dos temas dos materiais oficiais e pode ser trocado em `empresa.historia`.
3. **Nome oficial** do evento do vídeo `video-01` (hoje aparece como "Nome a confirmar").
4. **Arquivos de motion**, com o evento de cada um.
5. **Fotos da equipe e da operação/montagem** para Nossa História, hoje com fotos de eventos reaproveitadas, e **artes oficiais** para `assets/artes/`.
6. **Logo em vetor (SVG)** e códigos de cor do manual da marca. A assinatura atual foi recortada do selo de uma foto, em baixa resolução de origem.
7. Confirmação da lista de **Soluções** e dos nomes de eventos transcritos das peças.
8. **Endereço público do site** (`siteUrl`), para os links do PDF abrirem cada vídeo. Hoje apontam para o Instagram.
9. O documento "Hyper-Saturated Fluid" e as **sete capturas do Instagram** não chegaram como anexo. A direção fluida seguiu a descrição escrita. Os dados oficiais (20.000+, serviços, frases da arte de stands, CTA, site e Instagram) vieram do texto do pedido.
10. **Fotos reais de stands** e de **projetos/suporte técnico**, para os grupos de Soluções que hoje não têm imagem própria.
