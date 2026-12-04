# Pendências antes da publicação

Nada abaixo foi inventado no site: enquanto o dado não for confirmado, o campo fica vazio (`null`) e não aparece.

## 1. Dados cadastrais (`dados/loja.json`)

| Dado | Situação |
|---|---|
| Nome fantasia | Confirmado: Júnior Tech |
| Razão social | **Pendente** |
| CNPJ | **Pendente** (o Decreto 7.962/2013 exige exibir no site) |
| Endereço completo (logradouro, número, cidade) | **Pendente**: hoje só "Km 10, Aldeia · Em frente ao Empório de Aldeia" |
| CEP | **Pendente** |
| E-mail de atendimento | **Pendente** |
| WhatsApp | Confirmado: (81) 98138-7537 |
| Instagram | Confirmado: @juniortech_oficial |
| Horário | Em uso: segunda a sábado, 8h às 18h (confirmar feriados) |
| Mapa | Busca pelo Empório de Aldeia Km 10: trocar pelo link exato da loja |
| Foto da fachada e vídeo de inauguração | Confirmar que são da unidade Km 10 |

## 2. Comercial

- Formas de pagamento: Pix, crédito, débito, dinheiro e parcelamento estão todas como **não confirmadas**. O site exibe "As formas e condições de pagamento serão confirmadas pelo nosso atendimento." Marque `confirmado: true` só nas modalidades confirmadas, sem parcelas ou taxas não confirmadas.
- Entrega: hoje "Retirada na loja ou entrega, combinadas com o atendimento." Definir área, prazos e custos.
- Garantia contratual (além da legal), troca por preferência, prazo de reembolso, tempo de guarda das conversas: todos `null` em `politicas`.
- Catálogo oficial (`dados/produtos.json`) vazio: cadastrar produtos reais com preço, disponibilidade e fotos próprias.
- Banners oficiais de "Outros produtos" e "Assistência técnica" (hoje arte provisória escura, sem texto).
- Perfumes: campos prontos, sem foto; a categoria segue com banner + "Em breve".
- Foto `imagens-originais/nao-utilizadas/disco-de-vidro.webp` não usada: produto não identificado com segurança.
- Mensagem do WhatsApp: mantido o fechamento definido antes ("…combinar a forma de pagamento e retirada ou entrega."). O exemplo do último briefing termina com "…as condições de pagamento." Confirmar qual usar.

## 3. Pontos para validação jurídica

1. **Direito de arrependimento (art. 49 do CDC)** em pedido feito pelo WhatsApp e retirado na loja: o texto atual aplica os 7 dias a compras a distância; confirmar o entendimento para retirada presencial.
2. **Produto durável x não durável** (30 ou 90 dias): perfumes e acessórios de consumo precisam de classificação por produto.
3. **Guarda das conversas e dados do WhatsApp**: prazo e finalidade (LGPD).
4. **Encarregado / canal do titular** (LGPD art. 41): definir quem responde e por qual canal.
5. **Transferência internacional**: WhatsApp (Meta) e Vercel processam dados fora do Brasil.
6. **Decreto 7.962/2013**: CNPJ, endereço físico e eletrônico precisam estar visíveis antes de vender pelo site.
7. Revisão geral das minutas de Garantia, Pagamento, Trocas, Privacidade e Termos.

Depois da validação: `politicas.aprovadas: true` e `dataRevisao` atualizada. As páginas saem do modo minuta e entram no sitemap.
