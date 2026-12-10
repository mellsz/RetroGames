# Arquitetura e segurança

## Arquitetura da solução

O RetroGames segue uma arquitetura cliente-servidor em camadas.

```text
React + Vite (frontend)
        │ HTTP / JSON + cookie de sessão
ASP.NET Core Web API (Controllers)
        │
Services (regras de negócio)
        │
Repositories (acesso a dados)
        │
MySQL (scripts versionados em backend/database)
```

| Camada | Responsabilidade |
| --- | --- |
| `frontend/retrogames.web` | Interface React, navegação, estado do carrinho, responsividade e consumo da API. |
| `backend/RetroGames.WebApi` | Controllers, configuração HTTP, sessão, autorização e contrato da API. |
| `backend/RetroGames.Services` | Regras de domínio: autenticação, catálogo, gêneros, pedidos, estoque, frete e cancelamento. |
| `backend/RetroGames.Repositories` | Consulta e gravação no MySQL, incluindo operações transacionais. |
| `backend/database` | Criação, evolução e correções da estrutura de dados por scripts sequenciais. |
| `backend/RetroGames.WebApi.UnitTests` | Testes xUnit/Moq isolados de banco e interface. |

## Segurança aplicada

| Tema | Medida adotada |
| --- | --- |
| Senhas | Senhas não são persistidas em texto puro; o cadastro/autenticação trabalha com hash. |
| Sessão | A autenticação usa sessão por cookie; a API obtém o usuário autenticado antes de ações protegidas. |
| Autorização | Controllers e Services distinguem Cliente e Administrador. A interface não é a única barreira de acesso. |
| Mensagens de contato | O `MensagemContatoService` associa cada envio ao usuário da sessão; consulta, alteração do status e exclusão exigem a política de Administrador no Controller. |
| Dados financeiros | O servidor busca preço e estoque atuais, calcula subtotal/frete/total e persiste valores históricos no pedido. |
| Integridade de estoque | Pedido, itens e baixa de estoque usam transação; cancelamento autorizado repõe estoque. |
| Validação | Serviços rejeitam carrinho inválido, quantidade fora do limite, duplicidade, falta de estoque e mudança de situação inválida. |
| Banco | Chaves estrangeiras e unicidade preservam relacionamentos e evitam duplicidade estrutural. |
| Erros | A API retorna código e mensagem de negócio sem revelar detalhes internos de banco ou infraestrutura. |

## Fluxo de pedido seguro

1. O frontend envia somente identidade/quantidade dos itens.
2. `PedidoService` identifica o Cliente pela sessão e recarrega jogos no repositório.
3. O Service valida atividade, estoque e quantidade; o preço enviado pelo navegador não participa do cálculo.
4. O Service calcula subtotal, frete e total final, abre transação, grava pedido/itens e reduz estoque.
5. Em qualquer falha, a transação é revertida; em sucesso, o pedido Pendente fica disponível em Meus pedidos e na gestão administrativa.

## Decisões de evolução

- Mudanças de banco são scripts novos e sequenciais; não se reescreve histórico de scripts aplicados.
- Regras novas devem ser acrescentadas primeiro ao Service, com testes unitários, e só então expostas pelo Controller/Frontend.
- Rotas e estados protegidos precisam ser validados pela API mesmo quando a interface já os oculta.
