# Documentação acadêmica — RetroGames

Esta pasta complementa o `README.md` com os artefatos pedidos no desafio do Módulo de Compras e nos roteiros: modelo de dados, histórias de usuário, regras, endpoints, testes, interface e rastreabilidade.

| Documento | Objetivo |
| --- | --- |
| [MER.md](MER.md) | Modelo de dados, tabelas, chaves e relacionamentos. |
| [USER_STORIES.md](USER_STORIES.md) | Histórias C01–C08, critérios de aceite e telas. |
| [ENDPOINTS.md](ENDPOINTS.md) | Contrato das rotas, acesso e respostas da API. |
| [ARQUITETURA_E_SEGURANCA.md](ARQUITETURA_E_SEGURANCA.md) | Camadas, sessão, autorização, segurança e integridade dos dados. |
| [REGRAS_DE_NEGOCIO.md](REGRAS_DE_NEGOCIO.md) | Regras aplicadas na camada Service e códigos de erro. |
| [TESTES.md](TESTES.md) | Estratégia de testes unitários e execução da suíte. |
| [INTERFACE_E_USABILIDADE.md](INTERFACE_E_USABILIDADE.md) | Responsividade, estados de interface e heurísticas de Nielsen. |
| [RASTREABILIDADE_E_SPRINT.md](RASTREABILIDADE_E_SPRINT.md) | Relação entre requisito, código, teste, tela, commits e quadro da sprint. |

## Escopo documentado

O projeto implementa a versão completa do desafio: cadastro de cliente, carrinho, finalização, Meus pedidos, detalhe do pedido, gestão administrativa de pedidos e manutenção de gêneros. Como funcionalidade complementar, também inclui envio autenticado e gestão administrativa de mensagens de contato.

## Convenções

- `C01` a `C08` identificam os requisitos do desafio do módulo de compras.
- `RSxx` identifica regras da especificação original que continuam válidas, como segurança de sessão e senha em hash.
- As regras de negócio ficam em `backend/RetroGames.Services`; os Controllers apenas expõem o contrato HTTP.
- O banco é alterado por scripts sequenciais em `backend/database`.
