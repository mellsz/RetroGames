# Histórias de usuário e critérios de aceite

Este documento formaliza os requisitos `C01` a `C08` do desafio do Módulo de Compras. Cada história tem vínculo com a API, telas, Services e testes em [RASTREABILIDADE_E_SPRINT.md](RASTREABILIDADE_E_SPRINT.md).

## C01 — Cadastro de cliente

**Como visitante, quero criar uma conta, para realizar compras e consultar meus pedidos.**

Critérios de aceite:

- Nome, e-mail e senha são validados antes do cadastro.
- O e-mail é único e a senha é persistida apenas como hash.
- O novo usuário recebe perfil de Cliente e situação ativa.
- Após um cadastro válido, a sessão é criada automaticamente.
- Erros de validação ou e-mail repetido são apresentados sem expor dados sensíveis.

Telas: Cadastro e Login. API: `POST /api/Autenticacao/cadastrar`.

## C02 — Navegação conforme sessão e perfil

**Como usuário autenticado, quero ver opções compatíveis com meu perfil, para acessar somente as áreas autorizadas.**

Critérios de aceite:

- Visitante pode navegar pelo catálogo, mas não finaliza pedidos nem envia contato.
- Cliente visualiza carrinho, Meus pedidos e perfil; não visualiza nem acessa administração.
- Administrador acessa as áreas administrativas de jogos, plataformas, gêneros e pedidos.
- Rotas protegidas sem sessão retornam código `4` e HTTP `401`.
- A autorização é validada pela API, não apenas pela visibilidade dos botões.

Telas: cabeçalho, Login, Carrinho, Meus pedidos e painel administrativo. APIs: `GET /api/Autenticacao/eu`, `POST /api/Autenticacao/logout` e rotas protegidas.

## C03 — Carrinho de compras

**Como visitante ou cliente, quero montar meu carrinho, para preparar a compra dos jogos disponíveis.**

Critérios de aceite:

- O carrinho é mantido no navegador e continua disponível entre navegações da mesma pessoa.
- Apenas jogos disponíveis podem ser adicionados.
- A quantidade por item pode variar de `1` a `10`; o item pode ser removido.
- O subtotal é atualizado ao alterar a quantidade.
- O frete exibido é grátis a partir de R$ 200,00 de subtotal; abaixo desse valor, é R$ 8,00.
- O preço definitivo e a disponibilidade são recalculados pela API ao confirmar o pedido.

Telas: Catálogo, Detalhe do jogo e Carrinho. Persistência local: `localStorage`.

## C04 — Finalização da compra

**Como cliente autenticado, quero confirmar meu carrinho, para gerar um pedido válido.**

Critérios de aceite:

- Apenas Cliente autenticado pode finalizar; sem sessão, a resposta é `401` com código `4`.
- O pedido precisa conter itens sem repetição, com quantidade entre `1` e `10`; violação retorna `400` e código `3`.
- Jogo inexistente ou inativo retorna código `110`; estoque insuficiente retorna `111`.
- Preço unitário, subtotal, frete e total são calculados no `PedidoService`, nunca confiados ao navegador.
- O frete é R$ 8,00 quando o subtotal é menor que R$ 200,00; a partir de R$ 200,00 ele é gratuito.
- Pedido, itens e baixa de estoque são gravados em uma transação, com situação inicial **Pendente** e data em UTC.

Tela: Finalizar pedido. API: `POST /api/Pedido`.

## C05 — Meus pedidos

**Como cliente, quero consultar minhas compras, para acompanhar valores, itens e situações.**

Critérios de aceite:

- São exibidos exclusivamente pedidos do usuário da sessão, do mais recente para o mais antigo.
- Cada resumo informa situação, total final, quantidade de itens e data.
- Ao expandir um pedido, são apresentados itens, preço unitário histórico, subtotal, frete e total.
- O cliente pode cancelar pedido pendente; o estoque é devolvido pela regra de negócio.

Tela: Meus pedidos. APIs: `GET /api/Pedido/meus` e `POST /api/Pedido/{id}/cancelar`.

## C06 — Detalhe do pedido e autorização

**Como cliente ou administrador autorizado, quero abrir os detalhes de um pedido, para verificar seus dados completos.**

Critérios de aceite:

- Cliente acessa somente pedido próprio; tentativa de outro pedido retorna `403` e código `113`.
- Administrador pode consultar qualquer pedido.
- Pedido inexistente retorna `404` e código `109`.
- O detalhe contém cabeçalho, cliente, situação, itens, preço histórico, subtotal, frete e total final.

Telas: Meus pedidos e Detalhes do pedido administrativo. API: `GET /api/Pedido/{id}`.

## C07 — Gestão administrativa de pedidos

**Como administrador, quero listar, filtrar e alterar pedidos, para acompanhar a operação da loja.**

Critérios de aceite:

- Apenas Administrador consulta a lista completa, filtra por situação e altera uma situação.
- As situações disponíveis são Pendente, Pago, Enviado e Cancelado.
- Situação inexistente retorna código `112`; pedido inexistente retorna `109`.
- O cancelamento respeita a regra de negócio, não permite repetição e recompõe o estoque quando aplicável.
- A tela mostra capas corretas dos jogos, itens, valores, frete e total final persistidos.

Telas: Gestão de pedidos e Detalhes do pedido. APIs: `GET /api/Pedido`, `GET /api/SituacaoPedido` e `PUT /api/Pedido/{id}/situacao`.

## C08 — Manutenção de gêneros

**Como administrador, quero manter os gêneros do catálogo, para classificar os jogos corretamente.**

Critérios de aceite:

- Apenas Administrador inclui, altera, lista e exclui gêneros.
- O nome do gênero não pode ser duplicado; a tentativa retorna código `107`.
- Gênero associado a jogos não pode ser removido; a tentativa retorna código `108`.
- As mensagens de erro orientam a pessoa usuária sem expor detalhes internos.

Tela: Gestão de gêneros. API: `/api/Genero`.

## Funcionalidade complementar — Mensagens de contato

Esta funcionalidade administrativa complementa o escopo C01–C08 e não altera a identificação dos requisitos do desafio.

**Como cliente autenticado, quero enviar uma mensagem à loja, para esclarecer dúvidas ou solicitar informações.**

Critérios de aceite:

- O formulário de contato aceita assunto e mensagem; o envio associa a mensagem ao usuário autenticado.
- A mensagem deve ter conteúdo e no máximo 2.000 caracteres.
- Clientes sem sessão não enviam mensagens; a tentativa retorna código `114` / HTTP `401`.

**Como administrador, quero consultar e organizar as mensagens recebidas, para acompanhar as solicitações dos clientes.**

Critérios de aceite:

- A consulta apresenta nome, e-mail, conteúdo, data e status de resposta.
- É possível filtrar por status, buscar mensagens e marcar cada uma como respondida ou não respondida.
- É possível excluir mensagens; uma mensagem inexistente retorna código `117` / HTTP `404`.
- As operações administrativas são restritas ao perfil Administrador.

Telas: formulários de contato na página inicial e na página Contato; **Mensagens de clientes** no painel administrativo. APIs: `POST /api/MensagemContato`, `GET /api/MensagemContato`, `PUT /api/MensagemContato/{id}/status` e `DELETE /api/MensagemContato/{id}`.
