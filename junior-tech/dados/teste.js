/* =========================================================
   DADOS DE TESTE · somente para validar a sacola e o WhatsApp
   ---------------------------------------------------------
   Usados apenas por "npm run build:teste" (pasta dist-teste/,
   com noindex e faixa de aviso). NUNCA entram no build público.
   Nomes, preços e fotos são fictícios.
   ========================================================= */
export const PRODUTOS_TESTE = [
  { id: 'teste-carregador', categoria: 'carregadores', nome: '[TESTE] Carregador USB-C', marca: 'Marca Teste', modelo: 'TST-20', codigo: 'TST0001',
    descricao: 'Produto fictício para validar o fluxo de compra.', fotos: ['teste-carregador'], preco: 49.9, precoAnterior: 59.9, disponivel: true, destaque: true },
  { id: 'teste-capinha', categoria: 'capinhas', nome: '[TESTE] Capinha', marca: 'Marca Teste', fotos: ['teste-capinha'],
    compatibilidade: ['Modelo Teste A', 'Modelo Teste B'], preco: 29.9, disponivel: true,
    variacoes: { rotulo: 'Cor', opcoes: ['Preta', 'Transparente', { nome: 'Laranja', preco: 34.9 }, { nome: 'Rosa', disponivel: false }] } },
  { id: 'teste-fone', categoria: 'fones', nome: '[TESTE] Fone Bluetooth', fotos: ['teste-fone'], preco: null, disponivel: null },
  { id: 'teste-cabo', categoria: 'carregadores', nome: '[TESTE] Cabo 1 m', preco: 19.9, disponivel: true },
  { id: 'teste-indisponivel', categoria: 'carregadores', nome: '[TESTE] Power Bank indisponível', preco: 99.9, disponivel: false }
];

/* Fotos fictícias: imagens arquivadas do catálogo provisório. */
export const FOTOS_TESTE = {
  'teste-carregador': 'arquivo/catalogo-provisorio-2026-12/produtos/carregador-turbo.webp',
  'teste-capinha': 'arquivo/catalogo-provisorio-2026-12/produtos/capinha.webp',
  'teste-fone': 'arquivo/catalogo-provisorio-2026-12/produtos/fone-tws.webp'
};
