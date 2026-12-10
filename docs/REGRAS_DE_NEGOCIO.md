# Regras de negócio

As regras abaixo pertencem à camada `backend/RetroGames.Services`. Controllers validam o contrato HTTP e delegam o processamento aos Services; repositórios tratam a persistência.

## Autenticação, usuário e autorização

| ID | Regra |
| --- | --- |
| RN01 | E-mail de usuário é único e a senha é armazenada como hash. |
| RN02 | Um cadastro válido cria um Cliente ativo e inicia sua sessão. |
| RN03 | Toda rota protegida identifica o usuário pela sessão; ausência de sessão resulta em código `4` / HTTP `401`. |
| RN04 | A autorização é por perfil: Cliente e Administrador têm permissões distintas mesmo que alguém tente acessar uma URL diretamente. |

## Catálogo

| ID | Regra |
| --- | --- |
| RN05 | Plataforma e gênero não podem ter nomes duplicados. |
| RN06 | Plataforma e gênero vinculados a jogos não podem ser excluídos. |
| RN07 | Jogo só pode ser incluído ou alterado com plataforma, condição e dados válidos. |
| RN08 | Jogo inativo ou sem estoque não pode ser comprado. |

## Pedido, estoque e frete

| ID | Regra |
| --- | --- |
| RN09 | Somente Cliente autenticado finaliza pedido. |
| RN10 | Um pedido deve ter itens únicos, com quantidade inteira entre `1` e `10`. |
| RN11 | O preço unitário do pedido vem do banco na confirmação e fica gravado no item, preservando o histórico. |
| RN12 | A quantidade solicitada não pode exceder o estoque; confirmação válida reduz o estoque. |
| RN13 | O pedido nasce em situação **Pendente** e data/hora UTC. |
| RN14 | Frete é **R$ 8,00** para subtotal menor que **R$ 200,00** e **R$ 0,00** a partir de R$ 200,00. |
| RN15 | Total final = subtotal dos itens + frete; ambos são persistidos no pedido. |
| RN16 | Criação de pedido, itens e baixa de estoque ocorre em transação. Falha em qualquer etapa desfaz a operação. |
| RN17 | Cancelamento permitido devolve estoque uma única vez e impede novo cancelamento. |
| RN18 | Cliente só consulta ou cancela pedido próprio; administrador pode consultar e gerir todos. |

## Contato

| ID | Regra |
| --- | --- |
| RN19 | O envio de mensagem exige usuário autenticado e armazena a autoria para rastreabilidade. |
| RN20 | A mensagem deve conter texto e respeitar o limite de 2.000 caracteres; o serviço remove espaços excedentes no início e no fim e registra a data em UTC. |
| RN21 | Somente Administrador pode consultar mensagens e os dados do remetente; a listagem prioriza as mensagens mais recentes. |
| RN22 | Somente Administrador pode alterar o status de resposta ou excluir uma mensagem; uma mensagem inexistente retorna código `117` / HTTP `404`. |

## Códigos de domínio relevantes

| Código | Situação | Uso |
| --- | --- | --- |
| 3 | `400 Bad Request` | Pedido sem itens, item duplicado ou quantidade fora de 1–10. |
| 4 | `401 Unauthorized` | Sessão ausente em recurso protegido. |
| 100–106 | `404` ou `409` conforme a regra | Entidades do catálogo, condição ou e-mail inválidos/duplicados. |
| 107 | `409 Conflict` | Gênero duplicado. |
| 108 | `409 Conflict` | Exclusão de gênero ainda ligado a jogos. |
| 109 | `404 Not Found` | Pedido inexistente. |
| 110 | `400 Bad Request` | Jogo indisponível ou inativo para finalização. |
| 111 | `409 Conflict` | Estoque insuficiente. |
| 112 | `404 Not Found` | Situação de pedido inexistente. |
| 113 | `403 Forbidden` | Cliente sem permissão sobre pedido de outro usuário. |
| 114 | `401 Unauthorized` | Usuário não autenticado na regra de domínio. |
| 115 | `400 Bad Request` | Imagem de jogo inválida. |
| 116 | `409 Conflict` | Alteração ou cancelamento de pedido não permitido. |
| 117 | `404 Not Found` | Mensagem de contato inexistente. |
