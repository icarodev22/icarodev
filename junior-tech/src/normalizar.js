/* Normaliza e valida o catálogo. Usado no build (Node) e embutido no site.
   Campos vazios viram null/[] para que os templates mostrem só o que existe. */

const txt = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const num = (v) => (typeof v === 'number' && isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null);
const bool = (v) => (v === true ? true : v === false ? false : null);
const list = (v) => (Array.isArray(v) ? v.map(txt).filter(Boolean) : txt(v) ? [txt(v)] : []);

export function normText(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function variacoes(v, base) {
  if (!v || !Array.isArray(v.opcoes) || !v.opcoes.length) return null;
  const opcoes = v.opcoes.map((o) => {
    const obj = typeof o === 'string' ? { nome: o } : o || {};
    const nome = txt(obj.nome);
    if (!nome) return null;
    return {
      nome,
      preco: num(obj.preco) ?? base.preco,
      disponivel: bool(obj.disponivel) ?? base.disponivel,
      foto: txt(obj.foto)
    };
  }).filter(Boolean);
  return opcoes.length ? { rotulo: txt(v.rotulo) || 'Opção', opcoes } : null;
}

export function normalizar(CATEGORIAS, PRODUTOS, avisar = () => {}) {
  const ids = new Set();
  const produtos = [];
  (PRODUTOS || []).forEach((p, i) => {
    if (!p || !txt(p.id) || !txt(p.nome)) return avisar(`Produto #${i + 1} sem id ou nome: ignorado.`);
    if (!CATEGORIAS[p.categoria]) return avisar(`Produto "${p.id}": categoria "${p.categoria}" não existe: ignorado.`);
    if (ids.has(p.id)) return avisar(`Produto "${p.id}" duplicado: ignorado.`);
    ids.add(p.id);
    const preco = num(p.preco);
    let precoAnterior = num(p.precoAnterior);
    if (precoAnterior && (!preco || precoAnterior <= preco)) {
      avisar(`Produto "${p.id}": precoAnterior precisa ser maior que preco: promoção ignorada.`);
      precoAnterior = null;
    }
    const base = { preco, disponivel: bool(p.disponivel) };
    const out = {
      id: p.id.trim(),
      cat: p.categoria,
      nome: txt(p.nome),
      marca: txt(p.marca),
      modelo: txt(p.modelo),
      codigo: txt(p.codigo),
      descricao: txt(p.descricao),
      compat: list(p.compatibilidade),
      fotos: list(p.fotos || p.imagem),
      preco,
      precoAnterior,
      off: precoAnterior ? Math.round((1 - preco / precoAnterior) * 100) : 0,
      disponivel: base.disponivel,
      variacoes: variacoes(p.variacoes, base),
      destaque: p.destaque === true,
      ordem: i
    };
    // produto com variações: preço "a partir de" e disponível se alguma opção estiver
    if (out.variacoes) {
      const precos = out.variacoes.opcoes.map((o) => o.preco).filter(Boolean);
      out.precoMin = precos.length ? Math.min(...precos) : null;
      out.precoVaria = new Set(precos).size > 1;
      if (out.variacoes.opcoes.every((o) => o.disponivel === false)) out.disponivel = false;
    }
    out.busca = normText([out.nome, out.marca, out.modelo, out.codigo, CATEGORIAS[p.categoria].nome, ...out.compat, ...list(p.tags), ...(out.variacoes ? out.variacoes.opcoes.map((o) => o.nome) : [])].join(' '));
    produtos.push(out);
  });

  const categorias = Object.entries(CATEGORIAS).map(([id, c], i) => ({
    id,
    nome: c.nome,
    titulo: c.titulo || c.nome,
    descricao: c.descricao || '',
    banner: c.banner || null,
    alt: c.alt || '',
    foco: c.foco || null,
    wa: c.wa || c.nome.toLowerCase(),
    ordem: i,
    total: produtos.filter((p) => p.cat === id).length
  }));
  return { categorias, produtos };
}
