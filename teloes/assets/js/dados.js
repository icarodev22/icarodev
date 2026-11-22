/*
 * DADOS DO SITE — GRUPO TELÕES & CIA
 * ---------------------------------------------------------------
 * Toda a interface é montada a partir deste arquivo.
 * Regra: cada arquivo pertence a UM evento e a UM tipo de mídia.
 *   fotos   -> aparecem somente em "Produções realizadas"
 *   videos  -> aparecem somente em "Vídeos"
 *   motions -> aparecem somente em "Motions"
 * O vídeo de bastidores é institucional e fica só em "Nossa História".
 *
 * Campos vazios ("" ou null) NÃO aparecem no site público.
 * Abra o site com ?revisao no endereço para ver o que falta preencher.
 */
window.TC = {
  empresa: {
    nome: "Grupo Telões & Cia",
    sigla: "T&C",
    // Texto institucional oficial (Nossa História). Aguardando envio pela empresa.
    historia: [],
    // Ano de fundação, cidade-sede etc. — só preencher com informação confirmada.
    fundacao: "",
    sede: ""
  },

  contato: {
    // Número no formato internacional, só dígitos. Ex.: "5581999999999"
    whatsapp: "",
    // Como o número deve aparecer no botão. Ex.: "(81) 99999-9999"
    whatsappExibicao: "",
    whatsappMensagem: "Olá! Gostaria de falar com a Telões & Cia sobre um evento.",
    email: "",
    instagram: "teloeseciaoficial" // confirmado pelas peças enviadas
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
    { id: "apaes-pe-01", evento: "congresso-apaes-pe-3", pasta: "assets/producoes/congresso-apaes-pe-3/videos",
      w: 720, h: 1280, duracao: 18.5 },
    { id: "corrida-pink-01", evento: "corrida-pink-2026-granado", pasta: "assets/producoes/corrida-pink-2026-granado/videos",
      w: 720, h: 1280, duracao: 19.5 },
    { id: "video-01", evento: "evento-nao-identificado-a", pasta: "assets/producoes/evento-nao-identificado-a/videos",
      w: 720, h: 1280, duracao: 36.2 }
  ],

  /*
   * MOTIONS — conteúdo visual produzido para eventos.
   * Nenhum arquivo recebido até o momento. Modelo de entrada:
   * { id: "nome-do-arquivo", evento: "slug-do-evento",
   *   pasta: "assets/producoes/slug-do-evento/motions",
   *   w: 1920, h: 1080, duracao: 12, loop: true, audio: false }
   * O formato (16:9, 9:16, 1:1, painel especial) é lido de w/h.
   */
  motions: [],

  /*
   * HERO "THE STAGE" — textos editáveis.
   * O título é uma sugestão editorial, não um slogan oficial.
   */
  hero: {
    identificacao: "Grupo Telões & Cia · produção de eventos",
    titulo: "A estrutura por trás\ndo espetáculo.",   // \n = quebra de linha
    foto: "mul-569656212",          // fotografia principal (plenária Multiverso Verisure)
    loopVideo: true                  // vídeo de bastidores em loop silencioso
  },

  /*
   * QUADROS DA EQUIPE — fotogramas reais do vídeo de bastidores, usados em Nossa História.
   * rotulo: palavras que aparecem no próprio vídeo institucional.
   */
  equipe: [
    { arquivo: "assets/institucional/equipe/equipe-reuniao.jpg", w: 720, h: 900, rotulo: "Alinhamento",
      alt: "Equipe Telões & Cia reunida em sala, em roda" },
    { arquivo: "assets/institucional/equipe/equipe-anotacoes.jpg", w: 720, h: 900, rotulo: "Planejamento",
      alt: "Integrante da equipe fazendo anotações durante a reunião" },
    { arquivo: "assets/institucional/equipe/equipe-time.jpg", w: 720, h: 900, rotulo: "Troca de ideias",
      alt: "Integrantes da equipe com uniforme T&C sentados lado a lado" }
  ],

  /* INSTITUCIONAL — vídeo de bastidores (agora no Hero) */
  bastidores: {
    id: "bastidores", pasta: "assets/institucional/bastidores", w: 720, h: 1280, duracao: 31.7
  },

  /*
   * SOLUÇÕES — lista a validar com a empresa.
   * Cada item está associado a uma fotografia real onde a solução aparece.
   */
  solucoes: [
    { nome: "Painéis de LED", foto: "mul-572602107",
      texto: "Telões para palco, cenografia e áreas de circulação." },
    { nome: "Cenografia", foto: "sel-716885932",
      texto: "Painéis temáticos e ambientação visual alinhados à identidade de cada evento." },
    { nome: "Estrutura e montagem", foto: "mul-569810158",
      texto: "Montagem de palcos, portais e estruturas para painéis." },
    { nome: "Iluminação", foto: "sel-716722789",
      texto: "Iluminação de palco, plenária e ambientes." },
    { nome: "Ambientação de espaços", foto: "sel-715870753",
      texto: "Áreas de negócios, salas e plenárias prontas para receber o público." }
  ]
};
