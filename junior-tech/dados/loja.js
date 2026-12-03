/* =========================================================
   JÚNIOR TECH · DADOS DA LOJA
   ---------------------------------------------------------
   Contatos, unidade física, horários e textos institucionais.
   Tudo que aparece no site (cabeçalho, rodapé, seção da loja,
   mensagens de WhatsApp, metadados e dados estruturados do
   Google) sai deste arquivo. Depois de editar: npm run build.

   Unidade ativa: somente Km 10, Aldeia.
   ========================================================= */
export const LOJA = {
  nome: 'Júnior Tech',
  site: 'https://junior-tech-loja.vercel.app',

  whatsapp: {
    numero: '5581981387537',          // só dígitos, com 55 + DDD
    exibicao: '(81) 98138-7537',
    mensagemPadrao: 'Olá! Vim pelo site da Júnior Tech.'
  },

  instagram: {
    usuario: 'juniortech_oficial',
    url: 'https://instagram.com/juniortech_oficial'
  },

  unidade: {
    nome: 'Km 10, Aldeia',
    // Endereço como consta no projeto original. Confirmar rua e número
    // com a loja antes de publicar e completar os campos abaixo.
    referencia: 'Em frente ao Empório de Aldeia',
    bairro: 'Aldeia',
    cidade: '',                        // preencher quando confirmado (ex.: Camaragibe)
    estado: 'PE',
    cep: '',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Emp%C3%B3rio+de+Aldeia+Km+10',
    // Horário regular. dias: 0 = domingo … 6 = sábado
    horarios: [
      { dias: [1, 2, 3, 4, 5, 6], abre: '08:00', fecha: '18:00' }
    ],
    horarioTexto: 'Segunda a sábado, das 8h às 18h',
    horarioCurto: 'Seg a sáb · 8h–18h',
    fusoHorario: 'America/Recife',
    // Foto da fachada (arquivo em imagens-originais/marca). Confirmar que é a unidade Km 10.
    foto: 'fachada',
    fotoAlt: 'Fachada da loja Júnior Tech, com letreiro iluminado e porta de vidro',
    // Vídeo de inauguração: carregado somente quando o cliente toca em "Assistir".
    video: '/assets/media/inauguracao.mp4',
    videoLegenda: 'Inauguração da loja'
  },

  /* Diferenciais: somente fatos confirmados da operação. */
  diferenciais: [
    { titulo: 'Loja física em Aldeia', texto: 'Veja o produto de perto e tire dúvidas pessoalmente no Km 10.' },
    { titulo: 'Assistência técnica própria', texto: 'Reparo de celular, computador e notebook no mesmo endereço.' },
    { titulo: 'Pedido direto pelo WhatsApp', texto: 'Monte a sacola e envie em um toque. Sem cadastro e sem senha.' }
  ],

  /* ---------------------------------------------------------
     CONTEÚDO FUTURO
     Cada bloco só aparece no site quando tiver conteúdo.
     Nunca preencher com exemplos ou textos inventados.
     --------------------------------------------------------- */
  fotosLoja: [],        // ex.: { arquivo: 'loja-interior', alt: 'Interior da loja' }
  equipe: [],           // ex.: { nome: 'Nome', funcao: 'Técnico', arquivo: 'equipe-nome' }
  avaliacoes: [],       // somente avaliações verificadas: { autor, texto, nota, fonte, data }
  politicas: []         // ex.: { titulo: 'Garantia', texto: '…' } (somente políticas oficiais)
};

/* =========================================================
   ASSISTÊNCIA TÉCNICA
   Somente serviços confirmados. Não incluir prazos ou
   garantias até que a loja informe oficialmente.
   ========================================================= */
export const ASSISTENCIA = {
  // Foto da bancada (imagens-originais/banners). null = layout sem foto.
  imagem: null,
  alt: '',
  aparelhos: [
    {
      id: 'celular',
      nome: 'Celular',
      servicos: ['Troca de tela', 'Troca de bateria', 'Reparo de conector de carga', 'Troca de câmera', 'Troca de botões', 'Manutenção geral e diagnóstico']
    },
    {
      id: 'notebook',
      nome: 'Notebook',
      servicos: ['Diagnóstico de notebook', 'Formatação e manutenção', 'Upgrade de memória e SSD', 'Limpeza interna e troca de pasta térmica']
    },
    {
      id: 'computador',
      nome: 'Computador',
      servicos: ['Formatação e manutenção', 'Upgrade de memória e SSD', 'Limpeza interna e troca de pasta térmica']
    }
  ]
};
