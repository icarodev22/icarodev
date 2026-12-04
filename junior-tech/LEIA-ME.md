# Júnior Tech · site

Site estático da Júnior Tech (unidade Km 10, Aldeia). Sem servidor, sem banco de dados, sem pagamentos: o cliente monta a sacola e envia o pedido pelo WhatsApp. Um único arquivo de dados alimenta o site, a busca, os filtros, a sacola e a mensagem.

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | Instala esbuild e sharp (só para gerar o site e as imagens). |
| `npm run build` | **Versão pública** em `dist/`: só produtos oficiais (`dados/produtos.json`). |
| `npm run build:demo` | **Apresentação** em `dist-demo/`: oficiais + demonstrativos, com selo discreto e sem envio ao WhatsApp da loja. |
| `npm run build:teste` | Build de testes em `dist-teste/` (produtos fictícios). Nunca publicar. |
| `npm run preview` / `preview:demo` | Servidor local em http://localhost:4173 com os mesmos cabeçalhos de segurança da Vercel. |
| `npm run imagens` | Gera as versões otimizadas (AVIF/WebP) das fotos e banners. |
| `npm test` | Testes de ponta a ponta (Playwright). Rode os três builds antes. |
| `npm run perf` | Medições de desempenho com CPU e rede limitadas (simulação). |

`JT_DEMO=1 npm run build` gera a apresentação dentro de `dist/`, útil para um link de prévia na Vercel. O build público **falha** se encontrar um produto demonstrativo.

## Onde ficam os dados

| Arquivo | Conteúdo |
|---|---|
| `dados/loja.json` | Empresa, WhatsApp, Instagram, unidade, horários, pagamento, entrega, políticas, tecnologias de privacidade. Campos `null` não aparecem no site. |
| `dados/categorias.json` | Categorias: nome, descrição, banner, filtros específicos, texto do WhatsApp. |
| `dados/produtos.json` | **Catálogo oficial.** Vazio = categorias mostram "Em breve". |
| `dados/produtos.demo.json` | Produtos demonstrativos (apresentação). Nunca entram na versão pública. |
| `dados/produtos.teste.json` | Produtos fictícios dos testes automatizados. |
| `dados/politicas.js` | Textos de Garantia, Pagamento, Trocas, Privacidade e Termos (montados com os dados de `loja.json`). |

## Cadastrar um produto

1. Salve a foto em `imagens-originais/produtos/<categoria>/<nome-do-produto>.webp` (quadrada de preferência, sem texto nem marca-d'água; 1200 px ou mais).
2. Rode `npm run imagens`: gera 400, 800 e 1200 px em `public/assets/products/` (nunca amplia a original).
3. Adicione o produto em `dados/produtos.json`. Só `id`, `categoria`, `nome` e `fotos` são obrigatórios; o resto aparece apenas quando preenchido:

```json
{
  "id": "carregador-usb-c-20w",
  "categoria": "carregadores",
  "nome": "Carregador USB-C 20W",
  "marca": "…", "modelo": "…", "codigo": "…",
  "preco": 59.90, "precoAnterior": null,
  "disponivel": true,
  "cadastro": "2026-12-04",
  "descricao": "…",
  "fotos": ["carregadores/carregador-usb-c-20w"],
  "atributos": { "conexao": "USB-C", "potencia": "20W", "cor": "Branco" },
  "caracteristicas": ["…"],
  "especificacoes": [{ "nome": "Potência", "valor": "20W" }],
  "compatibilidade": ["…"],
  "embalagem": ["…"],
  "garantia": null,
  "variacoes": { "rotulo": "Cor", "filtro": "cor", "opcoes": ["Preto", { "nome": "Branco", "preco": 64.90, "disponivel": false }] }
}
```

- `id`: letras minúsculas, números e hífens; vira o endereço `/produto/<id>/`.
- `disponivel`: `true`, `false` ou ausente (ausente = "Disponibilidade confirmada pelo atendimento").
- `preco` ausente = "Consulte o valor"; na mensagem aparece "a consultar".
- `atributos` alimentam os filtros (chaves em `rotulosFiltros` de `categorias.json`). Um filtro só aparece quando separa produtos de verdade.
- `cadastro` (AAAA-MM-DD) habilita a ordenação "Novidades" quando houver datas diferentes. "Mais vendidos" só deve existir com dados reais de venda.
- `garantia`: só preencher com garantia contratual confirmada. Sem ela, vale a garantia legal.

## Banners de categoria

Banner em `imagens-originais/banners/<nome>.webp` (2000 × 667 ou maior) → `npm run imagens` → `"banner": "<nome>"` na categoria. Os títulos ficam no HTML, nunca na imagem. `outros` e a assistência usam arte provisória (`*-provisorio`) até os banners oficiais.

## Políticas e dados da empresa

Todas as páginas institucionais saem com o aviso **"Minuta em validação"**, fora do sitemap e com `noindex`, enquanto `politicas.aprovadas` for `false` em `dados/loja.json`. Depois da validação pela Júnior Tech (e por profissional jurídico, quando necessário), mude para `true` e atualize `dataRevisao`. Ver `PENDENCIAS.md`.

## Privacidade e cookies

O site não usa cookies nem rastreadores. Só guarda a sacola no navegador (`localStorage`, chave `juniortech-sacola`: id, variação e quantidade). Por isso não há aviso de cookies. Se um dia for incluída uma ferramenta opcional (análise, marketing), cadastre-a em `privacidade.tecnologias` com a categoria correta: o aviso de consentimento (Aceitar / Recusar / Personalizar) passa a aparecer sozinho, e a ferramenta só pode ser carregada depois do evento `jt:consentimento`.

## Segurança

- `vercel.json` define CSP, HSTS, nosniff, X-Frame-Options, Referrer-Policy e Permissions-Policy.
- Os dois scripts inline do `<head>` são autorizados por hash. Se mudarem, o build para e informa o hash novo para o `vercel.json`.
- Links externos usam `rel="noopener"`. Textos digitados no orçamento são limitados e limpos, e nunca entram no HTML.

## Publicação (Vercel)

Projeto com **Root Directory `junior-tech`**, Build Command `npm run build`, Output Directory `dist`. Não publicar `dist-demo/` nem `dist-teste/` como produção.
