/* =========================================================
   JÚNIOR TECH · PÁGINAS INSTITUCIONAIS (MINUTAS)
   ---------------------------------------------------------
   Textos de Garantia, Formas de pagamento, Trocas e devoluções,
   Política de Privacidade, Termos e condições e Dados da empresa.

   São MINUTAS: enquanto loja.json → politicas.aprovadas for false,
   todas as páginas exibem o aviso "Minuta em validação" e ficam fora
   do Google (noindex). Validar com o responsável pela Júnior Tech e,
   quando necessário, com profissional jurídico.

   Os dados (nome, WhatsApp, endereço, pagamento…) vêm de loja.json:
   não repita informação aqui. Campo null em loja.json = não exibido.
   ========================================================= */

export function politicas(L, h) {
  const { p, ul, a, wa, esc } = h;
  const U = L.unidade;
  const P = L.politicas;
  const confirmadas = L.pagamento.modalidades.filter((m) => m.confirmado);
  const canal = `pelo WhatsApp ${wa(L.whatsapp.exibicao)}${L.empresa.email ? ` ou pelo e-mail ${a('mailto:' + L.empresa.email, L.empresa.email)}` : ''}`;
  const loja = `na loja do ${esc(U.nome)}${U.referencia ? ` (${esc(U.referencia.toLowerCase())})` : ''}, ${esc(U.horarioTexto.toLowerCase())}`;
  const controlador = [L.empresa.razaoSocial, L.empresa.cnpj && `CNPJ ${L.empresa.cnpj}`].filter(Boolean).map(esc).join(', ');

  return [
    /* ---------------------------------------------------------- */
    {
      slug: 'garantia',
      titulo: 'Garantia',
      descricao: 'Prazos de garantia legal, vícios ocultos, garantia do fabricante e como solicitar atendimento na Júnior Tech.',
      resumo: 'Todo produto vendido pela Júnior Tech tem a garantia legal prevista no Código de Defesa do Consumidor. Veja os prazos e como pedir atendimento.',
      secoes: [
        ['Garantia legal', p('A garantia legal vale para todos os produtos e serviços, não depende de termo escrito e não pode ser afastada pelo fornecedor (CDC, arts. 24 e 25). O prazo para reclamar de defeitos aparentes ou de fácil constatação é de:') +
          ul(['<b>30 dias</b> para produtos e serviços não duráveis;', '<b>90 dias</b> para produtos e serviços duráveis, como carregadores, cabos, fones de ouvido, caixas de som, smartwatches e serviços de assistência técnica.']) +
          p('A contagem começa na entrega do produto ou no término do serviço (CDC, art. 26).')],
        ['Defeitos que aparecem com o uso', p('Quando o defeito não é perceptível no momento da compra e só se manifesta depois (vício oculto), o prazo começa a contar a partir do momento em que o defeito ficar evidenciado (CDC, art. 26, § 3º).')],
        ['O que acontece depois da reclamação', p('Constatado o defeito, a Júnior Tech tem até 30 dias para resolvê-lo. Se não for resolvido nesse prazo, você pode escolher entre (CDC, art. 18, § 1º):') +
          ul(['a substituição por outro produto da mesma espécie, em perfeitas condições de uso;', 'a restituição imediata da quantia paga, monetariamente atualizada;', 'o abatimento proporcional do preço.']) +
          p('Nos casos previstos no art. 18, § 3º, do CDC, essas alternativas podem ser exigidas de imediato.')],
        ['Garantia contratual', P.garantiaContratual ? p(esc(P.garantiaContratual))
          : p('Quando a Júnior Tech oferecer garantia adicional (contratual), ela complementa a garantia legal e é informada por escrito, com prazo, condições e forma de uso (CDC, art. 50).')],
        ['Garantia do fabricante', p('Alguns produtos contam também com garantia do fabricante. Quando houver, o prazo e as condições aparecem na página do produto ou no termo que acompanha o produto. A garantia do fabricante não substitui nem reduz a garantia legal.')],
        ['Como solicitar atendimento', `<ol class="steps"><li>Fale com a Júnior Tech ${canal}, ou vá ${loja}.</li><li>Informe o produto, a data aproximada da compra e descreva o defeito.</li><li>Combine com o atendimento a entrega do produto para análise.</li></ol>`],
        ['Documentos úteis', p('Para agilizar o atendimento, tenha em mãos o comprovante da compra (nota fiscal, recibo ou a conversa do pedido) e, quando houver, o termo de garantia do fabricante. A falta da embalagem original não impede o exercício da garantia legal.')]
      ]
    },
    /* ---------------------------------------------------------- */
    {
      slug: 'formas-de-pagamento',
      titulo: 'Formas de pagamento',
      descricao: 'Como funciona o pagamento dos pedidos feitos pelo site da Júnior Tech.',
      resumo: 'O site não processa pagamentos. A forma e as condições são combinadas com o atendimento antes da conclusão do pedido.',
      secoes: [
        ['Modalidades', confirmadas.length
          ? ul(confirmadas.map((m) => `<b>${esc(m.nome)}</b>${m.condicoes ? ` · ${esc(m.condicoes)}` : ''}`)) + p('Outras condições são informadas pelo atendimento.')
          : p(esc(L.pagamento.avisoPendente))],
        ['O pagamento não é feito pelo site', p('Nenhum pagamento é processado nesta página. Ao finalizar a sacola, o site apenas prepara a mensagem do pedido para o WhatsApp. O valor total, eventuais custos adicionais, a forma e as condições de pagamento são confirmados pelo atendimento antes da conclusão da compra.')],
        ['Segurança', p('A Júnior Tech não solicita pelo site dados de cartão de crédito, senhas ou dados bancários. Em caso de dúvida sobre qualquer mensagem enviada em nome da loja, confirme pelo WhatsApp oficial ' + wa(L.whatsapp.exibicao) + '.')]
      ]
    },
    /* ---------------------------------------------------------- */
    {
      slug: 'trocas-e-devolucoes',
      titulo: 'Trocas e devoluções',
      descricao: 'Direito de arrependimento, trocas por defeito, trocas por preferência e reembolso na Júnior Tech.',
      resumo: 'Entenda quando você pode desistir da compra, trocar um produto com defeito e como funciona a devolução dos valores. Seus direitos legais prevalecem sobre qualquer política interna.',
      secoes: [
        ['Compras feitas a distância', p('Em compras realizadas fora do estabelecimento comercial, como pedidos combinados pelo WhatsApp e entregues no seu endereço, você pode desistir da compra em até <b>7 dias corridos</b>, contados do recebimento do produto, sem precisar justificar (direito de arrependimento, CDC, art. 49).') +
          p('Os valores pagos, inclusive eventual custo de entrega, são devolvidos de imediato e monetariamente atualizados (CDC, art. 49, parágrafo único). O exercício desse direito não depende de o produto estar lacrado ou na embalagem original.')],
        ['Compras feitas na loja física', p('Em compras feitas presencialmente, a lei não prevê o direito de arrependimento. Isso não afeta a garantia contra defeitos, que vale para qualquer compra.')],
        ['Troca por preferência pessoal', P.trocaPorPreferencia ? p(esc(P.trocaPorPreferencia))
          : p('A troca de um produto sem defeito por preferência pessoal (por exemplo, cor, modelo ou gosto) em compras presenciais não é obrigatória por lei. Quando a Júnior Tech oferecer esse tipo de troca, as condições serão informadas pelo atendimento antes da compra.')],
        ['Produtos com defeito', p(`Produtos com defeito seguem as regras da garantia legal: 30 dias para reclamar de produtos não duráveis e 90 dias para duráveis, com prazo de até 30 dias para a solução. Veja os detalhes na página ${a('/garantia/', 'Garantia')}.`)],
        ['Como solicitar', `<ol class="steps"><li>Fale com a Júnior Tech ${canal}, ou vá ${loja}.</li><li>Informe o pedido, o produto e o motivo (arrependimento ou defeito).</li><li>O atendimento informa como devolver o produto e confirma a forma de restituição dos valores.</li></ol>`],
        ['Devolução dos valores', P.prazoReembolso ? p(esc(P.prazoReembolso))
          : p('No direito de arrependimento, a devolução é imediata e inclui todos os valores pagos. Nos casos de defeito não resolvido, a restituição segue as opções do art. 18 do CDC. A forma de restituição é combinada com você pelo atendimento.')]
      ]
    },
    /* ---------------------------------------------------------- */
    {
      slug: 'privacidade',
      titulo: 'Política de Privacidade',
      descricao: 'Como o site da Júnior Tech trata dados pessoais, armazenamento local e serviços externos, conforme a LGPD.',
      resumo: 'Este site não tem cadastro, login, formulário enviado a servidor, cookies de análise ou publicidade. Esta política explica, de forma objetiva, o que acontece com as informações quando você usa o site.',
      secoes: [
        ['Quem é o responsável', p(`O responsável pelo tratamento dos dados (controlador) é a ${esc(L.empresa.nomeFantasia)}${controlador ? `, ${controlador}` : ''}, com loja no ${esc(U.nome)}. Contato para assuntos de privacidade: ${canal}.`)],
        ['Quais dados são tratados', ul([
          '<b>Itens da sacola</b> (produto, variação e quantidade): ficam salvos somente no seu navegador. Não são enviados à Júnior Tech até você decidir enviar o pedido pelo WhatsApp.',
          '<b>Pedido de orçamento da assistência técnica</b> (aparelho, modelo e descrição do problema): o site apenas monta a mensagem. Nada é transmitido até você enviá-la pelo WhatsApp.',
          '<b>Conversas pelo WhatsApp</b>: nome e número do seu perfil e o conteúdo das mensagens que você enviar, para atendimento.',
          '<b>Dados técnicos de acesso</b> registrados pelo provedor de hospedagem (como endereço IP, data e hora, página acessada e navegador).'
        ]) + p('O site não coleta dados de cartão, senhas, documentos ou localização.')],
        ['Para que os dados são usados', ul(['responder pedidos, orçamentos e dúvidas;', 'confirmar disponibilidade, valores, pagamento, retirada ou entrega;', 'prestar atendimento pós-venda, garantia e trocas;', 'manter o site funcionando com segurança;', 'cumprir obrigações legais.'])],
        ['Bases legais', ul([
          'execução de contrato ou de procedimentos preliminares a pedido do titular, como orçamento e pedido (LGPD, art. 7º, V);',
          'cumprimento de obrigação legal ou regulatória (LGPD, art. 7º, II);',
          'legítimo interesse, para segurança e funcionamento do site (LGPD, art. 7º, IX).'
        ])],
        ['Armazenamento local e cookies', p('O site não utiliza cookies próprios nem de terceiros para análise ou publicidade. Ele usa somente o recurso abaixo, estritamente necessário para a sacola funcionar. Por isso, não exibe aviso de consentimento de cookies.') +
          `<div class="tbl"><table><thead><tr><th>Recurso</th><th>Tipo</th><th>Finalidade</th><th>Duração</th></tr></thead><tbody>${L.privacidade.tecnologias.map((t) => `<tr><td><code>${esc(t.nome)}</code></td><td>${esc(t.tipo)}</td><td>${esc(t.finalidade)}</td><td>${esc(t.duracao)}</td></tr>`).join('')}</tbody></table></div>` +
          '<p class="legal-action"><button type="button" class="btn btn-line" data-limpar-dados>Limpar dados salvos neste navegador</button><span class="legal-ok" data-limpar-ok role="status"></span></p>'],
        ['Serviços externos', ul(L.privacidade.servicosExternos.map((s) => `<b>${esc(s.nome)}</b>: ${esc(s.uso)}`)) +
          p('Cada serviço tem sua própria política de privacidade e pode armazenar dados em servidores fora do Brasil.')],
        ['Encaminhamento ao WhatsApp', p('Ao finalizar a sacola ou pedir um orçamento, o site abre o WhatsApp com a mensagem pronta. Você pode revisar e editar o texto antes de enviar. A partir do envio, a conversa também é tratada pelo WhatsApp, conforme a política da Meta.')],
        ['Compartilhamento', p('A Júnior Tech não vende dados pessoais. Os dados podem ser tratados pelos prestadores de serviço indicados acima, nos limites de cada serviço, ou compartilhados quando houver obrigação legal ou ordem de autoridade competente.')],
        ['Por quanto tempo os dados são guardados', ul([
          'Sacola: até você remover os itens ou limpar os dados do navegador.',
          `Conversas e pedidos: ${P.retencaoConversas ? esc(P.retencaoConversas) : 'pelo tempo necessário ao atendimento, ao pós-venda e ao cumprimento de obrigações legais.'}`,
          'Registros técnicos de acesso: pelo período definido pelo provedor de hospedagem e pela legislação aplicável.'
        ])],
        ['Seus direitos', p('Você pode solicitar, a qualquer momento (LGPD, art. 18):') + ul(['confirmação da existência de tratamento e acesso aos dados;', 'correção de dados incompletos, inexatos ou desatualizados;', 'anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade com a lei;', 'portabilidade, conforme regulamentação;', 'informação sobre com quem os dados são compartilhados;', 'eliminação dos dados tratados com consentimento e revogação do consentimento, quando for o caso.']) +
          p(`Para exercer seus direitos, fale com a Júnior Tech ${canal}. Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).`)],
        ['Segurança', p('O site é acessado por conexão segura (HTTPS) e não solicita senhas, dados bancários ou de cartão.')],
        ['Alterações nesta política', p('Esta política pode ser atualizada para refletir mudanças no site ou na legislação. A data da última revisão aparece no topo da página.')]
      ]
    },
    /* ---------------------------------------------------------- */
    {
      slug: 'termos',
      titulo: 'Termos e condições',
      descricao: 'Como funcionam o catálogo, a sacola e os pedidos pelo WhatsApp no site da Júnior Tech.',
      resumo: 'Estes termos explicam como usar o site, como os pedidos são encaminhados pelo WhatsApp e quando a compra é concluída. Eles não afastam nem limitam os direitos previstos no Código de Defesa do Consumidor.',
      secoes: [
        ['Sobre o site', p(`Este site é o catálogo online da ${esc(L.empresa.nomeFantasia)}, loja de acessórios e assistência técnica no ${esc(U.nome)}. Os dados da empresa estão na página ${a('/empresa/', 'Dados da empresa')}.`)],
        ['Catálogo', p('Você pode navegar pelas categorias, pesquisar e filtrar produtos. Preços, disponibilidade e características exibidos no site podem mudar e são sempre confirmados pelo atendimento antes da conclusão do pedido.')],
        ['Sacola', p('Os produtos escolhidos ficam salvos no seu navegador. Não é preciso criar conta. Você pode alterar quantidades, trocar variações e remover itens a qualquer momento.')],
        ['Envio do pedido pelo WhatsApp', p('Ao tocar em “Finalizar pelo WhatsApp”, o site abre uma conversa com a loja e uma mensagem com os itens, quantidades e valores da sacola. Você revisa a mensagem e decide se envia. O envio é um pedido, não a conclusão da compra.')],
        ['Confirmação antes da compra', p('Antes de concluir a contratação, o atendimento confirma com você:') + ul(['a disponibilidade dos produtos;', 'o preço total, incluindo eventuais despesas adicionais;', 'a forma e as condições de pagamento;', 'a forma, o prazo e as condições de retirada ou entrega.']) + p('A compra é concluída somente após essa confirmação e a sua concordância.')],
        ['Pagamento', p(`O site não processa pagamentos e não solicita dados de cartão ou bancários. Veja ${a('/formas-de-pagamento/', 'Formas de pagamento')}.`)],
        ['Retirada ou entrega', p(`${esc(L.entrega.texto)} A retirada acontece ${loja}.`)],
        ['Pós-venda', p(`Garantia, trocas e devoluções seguem a legislação e as páginas ${a('/garantia/', 'Garantia')} e ${a('/trocas-e-devolucoes/', 'Trocas e devoluções')}. Para assistência técnica, veja ${a('/assistencia-tecnica/', 'Assistência técnica')}.`)],
        ['Seus direitos', p('Nada nestes termos exclui ou limita direitos garantidos pelo Código de Defesa do Consumidor, pela Lei Geral de Proteção de Dados e pelas demais normas aplicáveis.')],
        ['Legislação e foro', p('Aplica-se a legislação brasileira. O consumidor pode propor ação no foro do seu domicílio (CDC, art. 101, I).')]
      ]
    }
  ];
}
