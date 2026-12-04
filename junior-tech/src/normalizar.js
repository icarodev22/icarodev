/* Normaliza e valida o catálogo. Usado no build (Node); o resultado é
   embutido no site. Campos vazios viram null/[] para que os templates
   mostrem só o que existe. */

const txt = (v) => (typeof v === 'string' && v.trim() ? v.trim() : typeof v === 'number' && isFinite(v) ? String(v) : null);
const num = (v) => (typeof v === 'number' && isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null);
const bool = (v) => (v === true ? true : v === false ? false : null);
const list = (v) => (Array.isArray(v) ? v.map(txt).filter(Boolean) : txt(v) ? [txt(v)] : []);
const data = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) ? v : null);

export function normText(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function variacoes(v, base) {
  if (!v || !Array.isArray(v.opcoes) || !v.opcoes.length) return null;
  const opcoes = v.opcoes.map((o) => {
    const obj = typeof o === 'string' ? { nome: o } : o || {};
    const nome = txt(obj.nome);
    if (!nome) return null;
    return { nome, preco: num(obj.preco) ?? base.preco, disponivel: bool(obj.disponivel) ?? base.disponivel, foto: txt(obj.foto) };
  }).filter(Boolean);
  return opcoes.length ? { rotulo: txt(v.rotulo) || 'Opção', filtro: txt(v.filtro), opcoes } : null;
}

/**
 * @param {object} CATS   categorias.json → categorias
 * @param {Array}  fontes [{ itens, demonstrativo }]
 */
export function normalizar(CATS, fontes, avisar = () => {}) {
  const ids = new Set();
  const produtos = [];
  let ordem = 0;
  for (const { itens, demonstrativo } of fontes) {
    (itens || []).forEach((p, i) => {
      const ref = p && p.id ? `"${p.id}"` : `#${i + 1}`;
      if (!p || !txt(p.id) || !txt(p.nome)) return avisar(`Produto ${ref} sem id ou nome: ignorado.`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) return avisar(`Produto ${ref}: id deve ter só letras minúsculas, números e hífens (vira o endereço da página): ignorado.`);
      if (!CATS[p.categoria]) return avisar(`Produto ${ref}: categoria "${p.categoria}" não existe: ignorado.`);
      if (ids.has(p.id)) return avisar(`Produto ${ref} duplicado: ignorado.`);
      ids.add(p.id);
      const preco = num(p.preco);
      let precoAnterior = num(p.precoAnterior);
      if (precoAnterior && (!preco || precoAnterior <= preco)) {
        avisar(`Produto ${ref}: precoAnterior precisa ser maior que preco: promoção ignorada.`);
        precoAnterior = null;
      }
      const base = { preco, disponivel: bool(p.disponivel) };
      const atributos = {};
      for (const [k, v] of Object.entries(p.atributos || {})) { const l = list(v); if (l.length) atributos[k] = l; }
      const out = {
        id: p.id,
        cat: p.categoria,
        nome: txt(p.nome),
        marca: txt(p.marca),
        modelo: txt(p.modelo),
        codigo: txt(p.codigo),
        descricao: txt(p.descricao),
        caracteristicas: list(p.caracteristicas),
        especificacoes: (Array.isArray(p.especificacoes) ? p.especificacoes : [])
          .map((e) => e && txt(e.nome) && txt(e.valor) ? { nome: txt(e.nome), valor: txt(e.valor) } : null).filter(Boolean),
        compat: list(p.compatibilidade),
        embalagem: list(p.embalagem),
        garantia: txt(p.garantia),
        fotos: list(p.fotos),
        preco,
        precoAnterior,
        off: precoAnterior ? Math.round((1 - preco / precoAnterior) * 100) : 0,
        disponivel: base.disponivel,
        variacoes: variacoes(p.variacoes, base),
        destaque: p.destaque === true,
        cadastro: data(p.cadastro),
        demo: !!demonstrativo,
        ordem: ordem++
      };
      // produto com variações: preço "a partir de" e indisponível só se todas estiverem
      if (out.variacoes) {
        const precos = out.variacoes.opcoes.map((o) => o.preco).filter(Boolean);
        out.precoMin = precos.length ? Math.min(...precos) : null;
        out.precoVaria = new Set(precos).size > 1;
        if (out.variacoes.opcoes.every((o) => o.disponivel === false)) out.disponivel = false;
      }
      // valores de filtro por chave (atributos + campos comuns + variação ligada a um filtro)
      const f = { ...atributos };
      if (out.marca) f.marca = [out.marca];
      if (out.compat.length) f.compatibilidade = [...new Set([...(f.compatibilidade || []), ...out.compat])];
      if (out.variacoes && out.variacoes.filtro) {
        f[out.variacoes.filtro] = [...new Set([...(f[out.variacoes.filtro] || []), ...out.variacoes.opcoes.map((o) => o.nome)])];
      }
      out.f = f;
      out.busca = normText([out.nome, out.marca, out.modelo, out.codigo, CATS[p.categoria].nome, ...out.compat, ...list(p.tags),
        ...Object.values(f).flat(), ...(out.variacoes ? out.variacoes.opcoes.map((o) => o.nome) : [])].join(' '));
      produtos.push(out);
    });
  }

  const categorias = Object.entries(CATS).map(([id, c], i) => ({
    id,
    nome: c.nome,
    titulo: c.titulo || c.nome,
    descricao: c.descricao || '',
    banner: c.banner || null,
    alt: c.alt || '',
    foco: c.foco || null,
    filtros: Array.isArray(c.filtros) ? c.filtros : [],
    wa: c.wa || c.nome.toLowerCase(),
    ordem: i,
    total: produtos.filter((p) => p.cat === id).length
  }));
  return { categorias, produtos };
}
