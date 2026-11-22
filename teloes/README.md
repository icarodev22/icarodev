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

1. **Hero THE STAGE.** Fotografia real em moldura arredondada, com a janela do vídeo de bastidores integrada.
   - O vídeo começa sozinho, sem som e em loop.
   - Há botões de play/pause e de som.
   - O movimento do cursor revela a janela, com interpolação suave e limites.
   - Ao rolar, o recorte se expande, o vídeo ganha destaque e a imagem recua para revelar a seção seguinte.
   - No mobile, a composição é própria, com o vídeo visível sem rolar.
2. **Nossa História.** Composição assimétrica com três fotogramas reais da equipe, tirados do vídeo institucional, e o texto distribuído entre as imagens.
3. **Soluções.** Seletor editorial sobre a superfície azul.
   - A fotografia troca com uma máscara suave.
   - O serviço ativo ganha cor, peso e um pequeno indicador.
   - "Falar sobre…" leva ao contato já com o assunto preenchido.
4. **Produções realizadas.** Começa direto nas fotografias.
   - No desktop, a galeria corre na horizontal conforme a rolagem vertical, com profundidade discreta.
   - No mobile, cada evento é um carrossel com scroll snap.
   - "Ver produção" abre a visualização exclusiva daquele evento.
5. **Vídeos.** Sala de exibição minimalista, com seletor de eventos e player na proporção original (9:16 ganha composição própria). Ao lado ficam as capas reais dos outros eventos.
6. **Motions.** Galeria de peças em proporção original, com player dedicado (loop, som, tela cheia). **A seção e o item de menu ficam ocultos enquanto não houver arquivos.** Ao cadastrar o primeiro motion, os dois aparecem sozinhos.
7. **Contato.** Superfície azul com recorte orgânico, assinatura, título comercial e botão principal (WhatsApp quando configurado; Instagram até lá).

A **apresentação comercial** (`#apresentacao` ou o link no header) tem 8 slides na nova identidade e exporta em PDF 16:9 (`apresentacao-teloes.pdf`).

## Separação das mídias

| Área | Conteúdo |
|---|---|
| Produções | 10 fotografias de 3 eventos: Multiverso Verisure, Seleção Pharmapele 2026, Conexão Fuiali |
| Vídeos | 3 vídeos: 3º Congresso Estadual das APAEs/PE, Corrida Pink 2026, evento sem nome confirmado |
| Motions | Nenhum arquivo recebido |
| Hero | Vídeo de bastidores (não se repete em outro lugar) |
| Nossa História | Três fotogramas do vídeo institucional (`assets/institucional/equipe/`) |

Todo o conteúdo fica em `assets/js/dados.js`:
- O título do Hero é editável (`hero.titulo`, e `\n` quebra a linha).
- Cada arquivo está ligado a um evento e a um tipo de mídia.

### Adicionar um motion

1. Coloque `<id>.mp4`, `<id>-capa.jpg` e `<id>-mini.jpg` em `assets/producoes/<evento>/motions/`.
2. Acrescente a entrada em `motions` no `dados.js`:
   ```js
   { id: "abertura-01", evento: "selecao-pharmapele-2026",
     pasta: "assets/producoes/selecao-pharmapele-2026/motions",
     w: 1920, h: 1080, duracao: 12, loop: true, audio: false }
   ```

### Atualizar o PDF

```bash
node scripts/gerar_pdf.js http://localhost:8080/ apresentacao-teloes.pdf
```

## Validação

O comando abaixo roda **63 verificações, e as 63 passam**:

```bash
node scripts/validar.js http://localhost:8080/ validacao/ [axe.min.js]
```

O que elas cobrem:
- **Abertura:** duração, exibição uma vez por sessão e botão de pular.
- **Hero:** autoplay silencioso, loop, revelação pelo cursor, som, play/pause e expansão na rolagem.
- **Header e navegação:** comportamento do header e seção ativa.
- **Mídias:** separação entre fotos, vídeos e motions.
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

1. Número de **WhatsApp** e **e-mail** comercial (`contato` em `dados.js`).
2. **Texto institucional** oficial para Nossa História.
3. **Nome oficial** do evento do vídeo `video-01` (hoje aparece como "Nome a confirmar").
4. **Arquivos de motion**, com o evento de cada um.
5. **Fotos de montagem/operação** (estruturas em execução), para reforçar Nossa História e Soluções.
6. **Logo em vetor (SVG)** e códigos de cor do manual da marca.
7. Confirmação da lista de **Soluções** e dos nomes de eventos transcritos das peças.
8. **Endereço público do site** (`siteUrl`), para os links do PDF abrirem cada vídeo. Hoje apontam para o Instagram.
9. O documento de referência "Hyper-Saturated Fluid" e as capturas citadas nos pedidos não chegaram como anexo. A direção fluida seguiu a descrição escrita.
