/*
 * DADOS DO SITE — GRUPO TELÕES & CIA
 *
 * REGRA DE MÍDIA: vídeos são vídeos, fotografias são fotografias, artes são artes.
 * Nenhuma imagem do site é gerada a partir de arquivos de vídeo (sem frames,
 * capas ou miniaturas extraídas de MP4).
 *
 * Pastas por categoria:
 *   assets/fotos/<evento>/      fotografias originais (versões 480/960/original)
 *   assets/artes/               artes e banners oficiais
 *   assets/videos/<evento>/     vídeos de eventos  ·  assets/videos/institucional/  bastidores
 *   assets/motions/<evento>/    motions
 *   assets/identidade/          assinatura T&C
 * ---------------------------------------------------------------
 * Toda a interface é montada a partir deste arquivo.
 * Regra: cada arquivo pertence a UM evento e a UM tipo de mídia.
 *   fotos   -> aparecem somente em "Produções realizadas"
 *   videos  -> aparecem somente em "Vídeos"
 *   motions -> aparecem somente em "Motions"
 * O vídeo de bastidores é institucional e fica só no Hero.
 *
 * Campos vazios ("" ou null) NÃO aparecem no site público.
 * Abra o site com ?revisao no endereço para ver o que falta preencher.
 */
window.TC = {
  empresa: {
    nome: "Grupo Telões & Cia",
    sigla: "T&C",
    /*
     * Nossa História — texto curto montado a partir dos temas da comunicação
     * oficial (planejamento, precisão técnica, bastidores, equipe técnica
     * especializada, tecnologia para eventos, preparação de estruturas).
     * Substitua pelo texto institucional oficial quando a empresa enviar.
     */
    historia: [
      "Por trás de cada evento, a Telões & Cia trabalha com planejamento, preparação das estruturas e precisão técnica na operação.",
      "A equipe técnica cuida dos bastidores, da tecnologia para eventos à montagem, para que tudo esteja pronto quando o público chegar."
    ],
    // Ano de fundação, cidade-sede etc. — só preencher com informação confirmada.
    fundacao: "",
    sede: ""
  },

  contato: {
    // Número no formato internacional, só dígitos. Ex.: "5581999999999"
    // (o telefone que aparece numa arte do Instagram ainda não foi conferido)
    whatsapp: "",
    // Como o número deve aparecer no botão. Ex.: "(81) 99999-9999"
    whatsappExibicao: "",
    whatsappMensagem: "Olá! Gostaria de solicitar um orçamento com a Telões & Cia.",
    email: "",
    instagram: "teloeseciaoficial",          // perfil oficial
    site: "www.teloesecia.com.br",           // site institucional informado nos materiais oficiais
    chamada: "Solicite seu orçamento"        // CTA usado nos materiais oficiais
  },

  // Endereço público do site (usado nos links e QR codes do PDF).
  // Enquanto vazio, o PDF aponta para o Instagram oficial.
  siteUrl: "",

  /*
   * EVENTOS
   * nome / complemento: transcritos das peças visíveis nas fotos e vídeos.
   * nome null = evento ainda sem nome confirmado (aparece como "Nome a confirmar").
   */
  eventos: {
    "multiverso-verisure-2025": { nome: "Multiverso Verisure", complemento: "Convenção de Vendas 2025" },
    "selecao-pharmapele-2026": { nome: "Seleção Pharmapele 2026", complemento: "Convenção de Franqueados" },
    "conexao-fuiali-3a-edicao": { nome: "Conexão Fuiali", complemento: "3ª edição" },
    "congresso-apaes-pe-3": { nome: "3º Congresso Estadual das APAEs/PE", complemento: "" },
    "corrida-pink-2026-granado": { nome: "Corrida Pink 2026", complemento: "Granado" },
    "evento-nao-identificado-a": { nome: null, complemento: "" }
  },

  /* FOTOGRAFIAS — Produções realizadas (somente fotos) */
  fotos: [
    { evento: "multiverso-verisure-2025", arquivo: "mul-569810158", w: 1440, h: 1440, larguras: [480, 960, 1440], cor: "#575152",
      alt: "Entrada do evento com painéis de LED e a marca Verisure" },
    { evento: "multiverso-verisure-2025", arquivo: "mul-569656212", w: 1440, h: 1440, larguras: [480, 960, 1440], cor: "#2d2117",
      alt: "Plenária lotada diante do palco com telões laterais" },
    { evento: "multiverso-verisure-2025", arquivo: "mul-572602107", w: 1440, h: 1440, larguras: [480, 960, 1440], cor: "#631d31",
      alt: "Palestrante no palco com painel de LED ao fundo" },
    { evento: "multiverso-verisure-2025", arquivo: "mul-571804588", w: 1440, h: 1440, larguras: [480, 960, 1440], cor: "#4b2f31",
      alt: "Participantes com bastões luminosos durante a convenção" },

    { evento: "selecao-pharmapele-2026", arquivo: "sel-716885932", w: 1254, h: 1022, larguras: [480, 960, 1254], cor: "#3f4247",
      alt: "Cenografia com painel de estádio e o escudo Seleção Pharmapele 2026" },
    { evento: "selecao-pharmapele-2026", arquivo: "sel-716722789", w: 1254, h: 1022, larguras: [480, 960, 1254], cor: "#4a4642",
      alt: "Salão montado com mesas, carpete azul e palco ao fundo" },
    { evento: "selecao-pharmapele-2026", arquivo: "sel-715870753", w: 1254, h: 1022, larguras: [480, 960, 1254], cor: "#706f81",
      alt: "Arena de Negócios com parede azul iluminada e balcões brancos" },

    { evento: "conexao-fuiali-3a-edicao", arquivo: "con-576527816", w: 1080, h: 720, larguras: [480, 960, 1080], cor: "#807c74",
      alt: "Palco com poltronas e telas de projeção da Conexão Fuiali" },
    { evento: "conexao-fuiali-3a-edicao", arquivo: "con-580649572", w: 1080, h: 720, larguras: [480, 960, 1080], cor: "#796d6a",
      alt: "Auditório preparado com cadeiras e materiais sobre os assentos" },
    { evento: "conexao-fuiali-3a-edicao", arquivo: "con-580729848", w: 1080, h: 721, larguras: [480, 960, 1080], cor: "#909da3",
      alt: "Mesa com prisma de identificação, taça e kit do participante" }
  ],

  /* VÍDEOS DE EVENTOS — somente vídeos, agrupados por evento */
  videos: [
    { id: "apaes-pe-01", evento: "congresso-apaes-pe-3", pasta: "assets/videos/congresso-apaes-pe-3",
      w: 720, h: 1280, duracao: 18.5 },
    { id: "corrida-pink-01", evento: "corrida-pink-2026-granado", pasta: "assets/videos/corrida-pink-2026-granado",
      w: 720, h: 1280, duracao: 19.5 },
    { id: "video-01", evento: "evento-nao-identificado-a", pasta: "assets/videos/evento-nao-identificado-a",
      w: 720, h: 1280, duracao: 36.2 }
  ],

  /*
   * MOTIONS — conteúdo visual produzido para eventos.
   * Nenhum arquivo recebido até o momento. Modelo de entrada:
   * { id: "nome-do-arquivo", evento: "slug-do-evento",
   *   pasta: "assets/motions/slug-do-evento",
   *   w: 1920, h: 1080, duracao: 12, loop: true, audio: false }
   * O formato (16:9, 9:16, 1:1, painel especial) é lido de w/h.
   */
  motions: [],

  /*
   * HERO "THE STAGE" — textos editáveis.
   * O título é uma sugestão editorial, não um slogan oficial.
   */
  hero: {
    identificacao: "Grupo Telões & Cia",
    /*
     * Marco institucional (editável). Texto oficial: "Mais de 20.000 eventos pelo Brasil".
     * O "+" é exibido junto ao número; mantenha "Mais de" para não afirmar um número exato.
     */
    marco: { antes: "Mais de", numero: "20.000", depois: "eventos pelo", destaque: "Brasil" },
    foto: "mul-569656212",          // fotografia principal (plenária Multiverso Verisure)
    loopVideo: true                  // vídeo de bastidores em loop silencioso
  },

  /*
   * IMAGENS DO LAYOUT — espaços fixos que recebem fotografias ou artes.
   * Cada item: { foto: "<arquivo do bloco fotos>" }  ou
   *            { arte: "assets/artes/arquivo.jpg", w: 1600, h: 1000, alt: "..." }
   * posicao: enquadramento (object-position) para adaptar a mesma imagem a outro corte.
   * temporaria: true = reaproveitamento provisório de foto já existente; troque quando
   *             chegarem fotos da equipe/operação (basta mudar a linha).
   * Nestes espaços a foto aparece sem nome de evento, para não se passar por outra produção.
   */
  imagens: {
    historia: [
      { foto: "sel-716722789", posicao: "50% 60%", temporaria: true },
      { foto: "con-580649572", posicao: "45% 55%", temporaria: true },
      { foto: "mul-569810158", posicao: "50% 40%", temporaria: true }
    ]
  },

  /* INSTITUCIONAL — vídeo de bastidores (somente no Hero) */
  bastidores: {
    id: "bastidores", pasta: "assets/videos/institucional", w: 720, h: 1280, duracao: 31.7
  },

  /*
   * SOLUÇÕES — lista a validar com a empresa.
   * Cada item está associado a uma fotografia real onde a solução aparece.
   */
  solucoes: [
    /*
     * Agrupamentos de navegação (não são nomes oficiais de departamentos).
     * itens: serviços citados na bio e nos materiais oficiais.
     * foto: só quando existe fotografia real daquele tipo de serviço; null = sem foto.
     * As fotos atuais são reaproveitamentos temporários dos registros existentes.
     */
    { nome: "Audiovisual", foto: "mul-572602107",
      itens: ["Painéis de LED", "Projeção", "Sonorização", "Iluminação"],
      texto: "Imagem, som e luz para palcos, plenárias e ambientes." },
    { nome: "Estruturas", foto: "con-576527816",
      itens: ["Estruturas para eventos", "Box truss", "Palco", "Mobiliário"],
      texto: "Estrutura física do evento, do palco ao mobiliário." },
    { nome: "Cenografia e stands", foto: "sel-716885932",
      itens: ["Cenografia", "Decoração", "Stands", "Projetos personalizados"],
      citacao: "Um stand bem planejado posiciona sua marca.",
      texto: "Projetos personalizados, estrutura de alto padrão e identidade visual em cada detalhe." },
    { nome: "Comunicação visual", foto: "sel-715870753",
      itens: ["Backdrops", "Totens"],
      texto: "Peças que levam a identidade do evento e das marcas para o espaço." },
    { nome: "Projetos e suporte técnico", foto: null,
      itens: ["Assessoria técnica", "Projetos", "Informática"],
      texto: "Planejamento técnico e suporte para o evento acontecer como foi projetado." }
  ]
};
