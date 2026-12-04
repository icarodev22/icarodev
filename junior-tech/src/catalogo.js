/* Filtros, ordenação e painel do catálogo.
   Funções puras: o build pré-renderiza o mesmo HTML que o navegador
   atualiza depois (sem salto de layout). */
import { esc, icon, money } from './templates.js';

export const priceOf = (p) => p.precoMin || p.preco || null;

/* faixas de preço: só as que tiverem produto aparecem */
const LIMITES = [50, 100, 150, 200, 300, 500];
export function faixaDe(v) {
  if (!v) return null;
  let a = 0;
  for (const b of LIMITES) { if (v < b) return `${a}-${b}`; a = b; }
  return `${a}-`;
}
export function faixaRotulo(id) {
  const [a, b] = id.split('-').map(Number);
  if (!a) return `Até ${money(b).replace(',00', '')}`;
  if (!b) return `Acima de ${money(a).replace(',00', '')}`;
  return `${money(a).replace(',00', '')} a ${money(b).replace(',00', '')}`;
}

/* valores de um produto para um filtro */
export function vals(p, key) {
  if (key === 'categoria') return [p.cat];
  if (key === 'preco') { const f = faixaDe(priceOf(p)); return f ? [f] : []; }
  if (key === 'disponibilidade') return p.disponivel === true ? ['sim'] : [];
  return p.f[key] || [];
}

/* aplica a seleção; "exceto" ignora um grupo (contagem por faceta) */
export function aplicar(base, sel, exceto) {
  const ativos = Object.entries(sel).filter(([k, v]) => k !== exceto && v && v.length);
  if (!ativos.length) return base;
  return base.filter((p) => ativos.every(([k, v]) => { const pv = vals(p, k); return v.some((x) => pv.includes(x)); }));
}

export function relevancia(cats) {
  return (a, b) => (b.destaque - a.destaque) || (cats[a.cat].ordem - cats[b.cat].ordem) || (a.ordem - b.ordem);
}
export function ordenar(list, sort, cats) {
  const rel = relevancia(cats);
  const l = list.slice();
  if (sort === 'menor' || sort === 'maior') {
    const d = sort === 'menor' ? 1 : -1;
    return l.sort((a, b) => {
      const pa = priceOf(a), pb = priceOf(b);
      if (!pa && !pb) return rel(a, b);
      if (!pa) return 1;
      if (!pb) return -1;
      return (pa - pb) * d || rel(a, b);
    });
  }
  if (sort === 'az') return l.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  if (sort === 'novidades') return l.sort((a, b) => (b.cadastro || '').localeCompare(a.cadastro || '') || rel(a, b));
  return l.sort(rel);
}
/* "Mais vendidos" só existirá quando houver dados reais de venda */
export function opcoesOrdem(base) {
  const o = [['relevancia', 'Relevância']];
  if (base.filter(priceOf).length > 1) o.push(['menor', 'Menor preço'], ['maior', 'Maior preço']);
  o.push(['az', 'Nome de A a Z']);
  if (new Set(base.map((p) => p.cadastro).filter(Boolean)).size > 1) o.push(['novidades', 'Novidades']);
  return o;
}

/* Grupos exibidos: definidos pelo conjunto base (categoria/busca), para
   não sumirem enquanto o cliente filtra. Só aparece o filtro que separa
   produtos de verdade (dois valores ou mais, ou um valor que nem todos têm). */
export function grupos(base, { pageCat, cats, rotulos }) {
  const keys = pageCat
    ? ['preco', 'marca', 'cor', ...cats[pageCat].filtros.filter((k) => !['preco', 'marca', 'cor'].includes(k)), 'disponibilidade']
    : ['categoria', 'preco', 'marca', 'cor', 'disponibilidade'];
  const out = [];
  for (const key of keys) {
    const cont = new Map();
    let com = 0;
    for (const p of base) {
      const v = vals(p, key);
      if (v.length) com++;
      v.forEach((x) => cont.set(x, (cont.get(x) || 0) + 1));
    }
    if (!cont.size || (cont.size === 1 && com === base.length)) continue;
    let opcoes = [...cont.keys()];
    if (key === 'categoria') opcoes.sort((a, b) => cats[a].ordem - cats[b].ordem);
    else if (key === 'preco') opcoes.sort((a, b) => parseFloat(a) - parseFloat(b));
    else opcoes.sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
    const label = (v) => key === 'categoria' ? cats[v].nome : key === 'preco' ? faixaRotulo(v) : key === 'disponibilidade' ? 'Somente disponíveis' : v;
    out.push({ key, rotulo: rotulos[key] || key, opcoes: opcoes.map((v) => ({ v, label: label(v) })) });
  }
  return out;
}

export function contaAtivos(sel) { return Object.values(sel).reduce((n, v) => n + (v ? v.length : 0), 0); }

/* painel de filtros (lateral no desktop, folha inferior no celular) */
export function painelHTML(gs, sel, base) {
  return gs.map((g) => {
    const outros = aplicar(base, sel, g.key);
    const marcados = sel[g.key] || [];
    const linhas = g.opcoes.map((o) => {
      const n = outros.filter((p) => vals(p, g.key).includes(o.v)).length;
      const on = marcados.includes(o.v);
      if (!n && !on) return '';
      const id = `f-${g.key}-${o.v}`.replace(/[^a-zA-Z0-9-]/g, '_');
      return `<label class="fopt" for="${esc(id)}"><input type="checkbox" id="${esc(id)}" data-g="${esc(g.key)}" value="${esc(o.v)}"${on ? ' checked' : ''}>` +
        `<span class="fbox" aria-hidden="true">${icon('check')}</span><span class="flabel">${esc(o.label)}</span><span class="fn">${n}</span></label>`;
    }).join('');
    if (!linhas) return '';
    return `<details class="fgroup" open><summary>${esc(g.rotulo)}${marcados.length ? `<span class="fcount">${marcados.length}</span>` : ''}${icon('down', 'ico ico-sm')}</summary><div class="fopts">${linhas}</div></details>`;
  }).join('');
}

/* filtros ativos como etiquetas removíveis */
export function ativosHTML(gs, sel) {
  const tags = [];
  for (const g of gs) for (const v of sel[g.key] || []) {
    const o = g.opcoes.find((x) => x.v === v);
    if (o) tags.push(`<button type="button" class="ftag" data-rmf="${esc(g.key)}" data-v="${esc(v)}" aria-label="Remover filtro ${esc(g.rotulo)}: ${esc(o.label)}">${esc(o.label)}${icon('close', 'ico ico-sm')}</button>`);
  }
  return tags.length ? tags.join('') + '<button type="button" class="ftag-clear" data-clear-f>Limpar filtros</button>' : '';
}

export function ordemHTML(opts, atual) {
  if (opts.length < 2) return '';
  return `<label class="select sort"><span class="sort-l">Ordenar</span><select data-sort aria-label="Ordenar produtos">${opts.map(([v, l]) => `<option value="${v}"${atual === v ? ' selected' : ''}>${l}</option>`).join('')}</select>${icon('down')}</label>`;
}

export const contagem = (n) => `${n} ${n === 1 ? 'produto' : 'produtos'}`;
