# Endpoints e controle de acesso

Todas as respostas usam o envelope `{ responseCode, data, errorMessage }`. A política padrão exige autenticação; somente rotas marcadas explicitamente como públicas aceitam visitantes.

## Autenticação e sessão

| Método e rota | Acesso | Finalidade |
| --- | --- | --- |
| `POST /api/Autenticacao/login` | Público | Autentica e cria sessão por cookie. |
| `POST /api/Autenticacao/cadastrar` | Público | Cria cliente ativo e inicia a sessão. |
| `POST /api/Autenticacao/logout` | Logado | Encerra a sessão. |
| `GET /api/Autenticacao/eu` | Logado | Retorna o usuário da sessão. |

## Catálogo e contato

| Método e rota | Acesso | Finalidade |
| --- | --- | --- |
| `GET /api/Jogo` e `GET /api/Jogo/{id}` | Público | Lista e detalha jogos. |
| `POST`, `PUT`, `DELETE /api/Jogo` | Administrador | Mantém jogos; `PATCH /api/Jogo/{id}/ativar` reativa. |
| `GET /api/Plataforma` e `GET /api/Plataforma/{id}` | Público | Consulta plataformas. |
| `POST`, `PUT`, `DELETE /api/Plataforma` | Administrador | Mantém plataformas. |
| `GET /api/Genero` e `GET /api/Genero/{id}` | Público | Consulta gêneros. |
| `POST`, `PUT`, `DELETE /api/Genero` | Administrador | Mantém gêneros. |
| `GET /api/CondicaoJogo` | Público | Lista condições de conservação. |
| `POST /api/MensagemContato` | Logado | Registra mensagem de contato. |

## Módulo de compras

| Requisito | Método e rota | Acesso | Finalidade |
| --- | --- | --- | --- |
| C04 | `POST /api/Pedido` | Cliente | Cria pedido, itens e baixa estoque em uma transação. |
| C05 | `GET /api/Pedido/meus` | Cliente | Lista pedidos do usuário autenticado. |
| C06 | `GET /api/Pedido/{id}` | Cliente dono ou administrador | Retorna detalhe completo do pedido. |
| C07 | `GET /api/Pedido?idSituacao=` | Administrador | Lista pedidos, opcionalmente filtrados por situação. |
| C07 | `PUT /api/Pedido/{id}/situacao` | Administrador | Atualiza a situação ou cancela com reposição de estoque. |
| C07 | `GET /api/SituacaoPedido` | Administrador | Lista situações disponíveis. |
| C06 | `POST /api/Pedido/{id}/cancelar` | Cliente dono | Cancela pedido pendente e repõe estoque. |

## Códigos de erro do módulo

| Código | HTTP | Significado |
| --- | --- | --- |
| 3 | 400 | Pedido vazio, item repetido ou quantidade fora de 1–10. |
| 4 | 401 | Sem sessão ao acessar rota protegida. |
| 107 | 409 | Nome de gênero repetido. |
| 108 | 409 | Gênero ainda vinculado a jogos. |
| 109 | 404 | Pedido não encontrado. |
| 110 | 400 | Jogo inexistente ou inativo na finalização. |
| 111 | 409 | Estoque insuficiente. |
| 112 | 404 | Situação de pedido não encontrada. |
| 113 | 403 | Cliente tentou consultar pedido de outro usuário. |
| 116 | 409 | Pedido não pode ser cancelado ou alterado após cancelamento. |
