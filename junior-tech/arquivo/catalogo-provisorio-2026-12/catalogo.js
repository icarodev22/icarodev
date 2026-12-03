/* =========================================================
   JÚNIOR TECH · CATÁLOGO
   ---------------------------------------------------------
   Único lugar para atualizar categorias, produtos e preços.
   Depois de editar: npm run build.

   Campos de cada produto
     id             identificador único, sem espaços nem acentos
     categoria      uma das chaves de CATEGORIAS
     nome           nome exibido no site
     imagem         nome do arquivo em imagens-originais/produtos (sem extensão)
                    ou null enquanto não houver foto oficial
     descricao      texto curto opcional. Somente informação confirmada.
     preco          número em reais (ex.: 39.9) ou null = "Consulte o preço"
     precoAnterior  SOMENTE com promoção real; precisa ser maior que preco
     disponivel     true = Disponível · false = Indisponível · null = não exibe
     destaque       true = entra na vitrine de destaques
     tags           palavras extras para a pesquisa (opcional)

   Use ponto como separador decimal (39.9, não 39,90).
   ========================================================= */

export const CONFIG = {
  // true  = fotos de produto ainda não são oficiais: o site mostra o
  //         marcador "Foto oficial em breve" em vez da imagem.
  // false = usa o campo "imagem" de cada produto.
  fotosPendentes: true,
  // quantidade exibida antes do botão "Mostrar mais produtos"
  porPagina: 12
};

export const CATEGORIAS = {
  carregadores: {
    nome: 'Carregadores e cabos',
    curto: 'Carregadores',
    descricao: 'Carregador turbo USB-C, cabo reforçado, carregador veicular e power bank.',
    imagem: 'cat-carregadores',
    banner: 'carregadores',
    principal: true
  },
  capinhas: {
    nome: 'Capinhas e películas',
    curto: 'Capinhas',
    descricao: 'Capinha e película de vidro para o seu modelo de celular.',
    imagem: 'cat-capinhas',
    banner: 'capinhas',
    principal: true
  },
  fones: {
    nome: 'Fones de ouvido',
    curto: 'Fones',
    descricao: 'Bluetooth TWS, com fio P2, esportivo e headset gamer.',
    imagem: 'cat-fones',
    banner: 'fones',
    principal: true
  },
  outros: {
    nome: 'Outros acessórios',
    curto: 'Outros',
    descricao: 'Suporte veicular e smartwatch.',
    imagem: null,
    banner: null,
    principal: true
  },
  sons: {
    nome: 'Caixas de som',
    curto: 'Caixas de som',
    descricao: 'Caixas Bluetooth compactas, portáteis grandes, mini speaker USB e soundbar.',
    imagem: 'cat-sons',
    banner: 'sons',
    principal: false
  },
  perfumes: {
    nome: 'Perfumes',
    curto: 'Perfumes',
    descricao: 'Contratipos masculinos, femininos e unissex, e kit com nécessaire.',
    imagem: 'cat-perfumes',
    banner: 'perfumes',
    principal: false
  }
};

export const PRODUTOS = [
  // ---------- Carregadores e cabos ----------
  { id: 'carregador-turbo', categoria: 'carregadores', nome: 'Carregador Turbo USB-C', imagem: 'carregador-turbo', preco: null, precoAnterior: null, disponivel: null, destaque: true, tags: ['fonte', 'tomada', 'turbo', 'usb c'] },
  { id: 'cabo-reforcado', categoria: 'carregadores', nome: 'Cabo Reforçado', imagem: 'cabo-reforcado', preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['cabo usb', 'fio'] },
  { id: 'carregador-veicular', categoria: 'carregadores', nome: 'Carregador Veicular', imagem: 'carregador-veicular', preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['carro', 'automotivo'] },
  { id: 'power-bank', categoria: 'carregadores', nome: 'Power Bank', imagem: null, preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['bateria externa', 'carregador portatil'] },

  // ---------- Capinhas e películas ----------
  { id: 'capinha', categoria: 'capinhas', nome: 'Capinha de Celular', imagem: 'capinha', preco: null, precoAnterior: null, disponivel: null, destaque: true, tags: ['capa', 'case', 'protecao'] },
  { id: 'pelicula', categoria: 'capinhas', nome: 'Película de Vidro', imagem: null, preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['vidro', 'protecao de tela'] },

  // ---------- Fones de ouvido ----------
  { id: 'fone-tws', categoria: 'fones', nome: 'Fone Bluetooth TWS', imagem: 'fone-tws', preco: null, precoAnterior: null, disponivel: null, destaque: true, tags: ['sem fio', 'bluetooth', 'earbuds'] },
  { id: 'fone-fio', categoria: 'fones', nome: 'Fone com Fio P2', imagem: null, preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['p2', 'com fio'] },
  { id: 'headset-gamer', categoria: 'fones', nome: 'Headset Gamer', imagem: 'headset-gamer', preco: null, precoAnterior: null, disponivel: null, destaque: true, tags: ['jogo', 'gamer', 'game'] },
  { id: 'fone-esportivo', categoria: 'fones', nome: 'Fone Bluetooth Esportivo', imagem: 'fone-esportivo', preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['academia', 'treino', 'sem fio'] },

  // ---------- Outros acessórios ----------
  { id: 'suporte-veicular', categoria: 'outros', nome: 'Suporte Veicular', imagem: null, preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['carro', 'suporte de celular'] },
  { id: 'smartwatch', categoria: 'outros', nome: 'Relógio Smartwatch', imagem: null, preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['relogio', 'smart watch'] },

  // ---------- Caixas de som ----------
  { id: 'caixa-compacta', categoria: 'sons', nome: 'Caixa de Som Bluetooth Compacta', imagem: 'caixa-compacta', preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['caixinha', 'bluetooth'] },
  { id: 'caixa-grande', categoria: 'sons', nome: 'Caixa de Som Portátil Grande', imagem: null, preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['festa', 'bluetooth'] },
  { id: 'mini-speaker', categoria: 'sons', nome: 'Mini Speaker USB', imagem: 'mini-speaker', preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['computador', 'usb'] },
  { id: 'soundbar', categoria: 'sons', nome: 'Soundbar Compacta', imagem: null, preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['tv', 'barra de som'] },

  // ---------- Perfumes ----------
  { id: 'perfume-masculino', categoria: 'perfumes', nome: 'Perfume Masculino Contratipo', imagem: 'perfume-masculino', preco: null, precoAnterior: null, disponivel: null, destaque: false },
  { id: 'perfume-feminino', categoria: 'perfumes', nome: 'Perfume Feminino Contratipo', imagem: 'perfume-feminino', preco: null, precoAnterior: null, disponivel: null, destaque: false },
  { id: 'perfume-unissex', categoria: 'perfumes', nome: 'Perfume Unissex', imagem: 'perfume-unissex', preco: null, precoAnterior: null, disponivel: null, destaque: false },
  { id: 'perfume-kit', categoria: 'perfumes', nome: 'Kit Perfume + Nécessaire', imagem: null, preco: null, precoAnterior: null, disponivel: null, destaque: false, tags: ['presente', 'necessaire'] }
];
