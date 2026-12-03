/* =========================================================
   JÚNIOR TECH · CATÁLOGO
   ---------------------------------------------------------
   Único lugar para cadastrar categorias e produtos.
   Depois de editar: npm run imagens (se houver foto nova) e npm run build.

   Enquanto uma categoria não tiver produtos, o site mostra o aviso
   "Em breve, novos produtos" com o botão "Consultar disponibilidade".
   Ao cadastrar o primeiro produto da categoria, o aviso some sozinho.

   ---------------------------------------------------------
   MODELO DE PRODUTO (copie, cole em PRODUTOS e preencha)
   Somente "id", "categoria" e "nome" são obrigatórios.
   Campos vazios (null, '' ou []) não aparecem no site.

   {
     id: 'carregador-xyz-20w',         // único, sem espaços e sem acentos
     categoria: 'carregadores',        // uma das chaves de CATEGORIAS
     nome: 'Carregador USB-C 20W',
     marca: '',                        // ex.: 'Marca X'
     modelo: '',                       // ex.: 'ABC-20'
     codigo: '',                       // código interno / EAN, se houver
     descricao: '',                    // texto curto e somente informação confirmada
     compatibilidade: [],              // ex.: ['iPhone 15', 'Galaxy S24']
     fotos: [],                        // arquivos de imagens-originais/produtos, sem extensão.
                                       // A primeira é a principal.
     preco: null,                      // número: 39.9  ·  null = "Consulte o preço"
     precoAnterior: null,              // SOMENTE promoção real; maior que preco
     disponivel: null,                 // true = Disponível · false = Indisponível · null = não exibe
     variacoes: null,                  // ex.: { rotulo: 'Cor', opcoes: ['Preto', 'Branco'] }
                                       // opção com dados próprios:
                                       //   { nome: 'Branco', preco: 42.9, disponivel: false, foto: 'arquivo' }
     destaque: false,                  // true = aparece primeiro na vitrine
     tags: []                          // palavras extras para a pesquisa
   }

   Use ponto como separador decimal (39.9, não 39,90).
   ========================================================= */

export const CONFIG = {
  porPagina: 12          // produtos exibidos antes do botão "Mostrar mais"
};

/* Ordem das chaves = ordem no site.
   banner: arquivo em imagens-originais/banners (sem extensão) ou null
   foco:   enquadramento da foto (0–100). desktop = posição horizontal,
           celular = centro do recorte vertical, miniatura = recorte do card
   Fones e caixas de som compartilham a mesma arte com recortes diferentes. */
export const CATEGORIAS = {
  capinhas: {
    nome: 'Capinhas',
    titulo: 'Capinhas',
    descricao: 'Capinhas e películas de vidro para o seu modelo de celular.',
    banner: 'capinhas',
    alt: 'Capinhas de celular transparente, laranja e preta sobre base escura',
    foco: { desktop: 70, celular: 72, miniatura: 68 },
    wa: 'capinhas e películas'
  },
  carregadores: {
    nome: 'Carregadores e cabos',
    titulo: 'Carregadores e cabos',
    descricao: 'Carregadores de tomada, veiculares, cabos e power bank.',
    banner: 'carregadores',
    alt: 'Carregador branco, carregador preto com entradas USB e USB-C e cabo trançado sobre a mesa',
    foco: { desktop: 70, celular: 70, miniatura: 72 },
    wa: 'carregadores e cabos'
  },
  fones: {
    nome: 'Fones de ouvido',
    titulo: 'Fones de ouvido',
    descricao: 'Fones Bluetooth, com fio, esportivos e headsets.',
    banner: 'fones-e-caixas',
    alt: 'Headphone preto e fone sem fio com estojo ao lado de caixas de som',
    foco: { desktop: 74, celular: 94, miniatura: 88 },
    wa: 'fones de ouvido'
  },
  sons: {
    nome: 'Caixas de som',
    titulo: 'Caixas de som',
    descricao: 'Caixas de som Bluetooth compactas, portáteis e soundbars.',
    banner: 'fones-e-caixas',
    alt: 'Caixas de som Bluetooth com detalhes em laranja sobre base de madeira',
    foco: { desktop: 62, celular: 66, miniatura: 60 },
    wa: 'caixas de som'
  },
  smartwatches: {
    nome: 'Smartwatches',
    titulo: 'Smartwatches',
    descricao: 'Relógios smartwatch e pulseiras.',
    banner: 'smartwatches',
    alt: 'Três relógios smartwatch, rosa e pretos, sobre base escura com luz laranja',
    foco: { desktop: 70, celular: 70, miniatura: 64 },
    wa: 'smartwatches e relógios'
  },
  perfumes: {
    nome: 'Perfumes',
    titulo: 'Perfumes',
    descricao: 'Perfumes masculinos, femininos e unissex.',
    banner: 'perfumes',
    alt: 'Três frascos de perfume sobre pedra com fundo laranja',
    foco: { desktop: 76, celular: 78, miniatura: 76 },
    wa: 'perfumes'
  },
  outros: {
    nome: 'Outros acessórios',
    titulo: 'Outros acessórios',
    descricao: 'Suportes veiculares e outros acessórios para celular.',
    banner: null,
    alt: '',
    foco: null,
    wa: 'outros acessórios'
  }
};

/* Produtos oficiais. Vazio até o levantamento na loja.
   Os dados provisórios anteriores estão em arquivo/catalogo-provisorio-2026-12/. */
export const PRODUTOS = [];
