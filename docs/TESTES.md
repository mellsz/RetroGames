# Testes unitários

## Objetivo e isolamento

Os testes unitários verificam regras da camada Service sem acesso ao banco de dados. O projeto `backend/RetroGames.WebApi.UnitTests` utiliza:

- **xUnit** para organização e execução dos cenários;
- **Moq** para simular repositórios, sessão, transação e dependências externas;
- dados em memória nos *mocks*, sem depender de MySQL, navegador ou API em execução.

Essa abordagem permite validar a regra de negócio antes da integração com Controllers, banco e interface.

## Serviços e cenários cobertos

| Área | Exemplos de cenários cobertos |
| --- | --- |
| Plataforma | Inclusão, alteração, duplicidade, inexistência e bloqueio de exclusão vinculada. |
| Jogo e listagem | Cadastro/alteração, validações de plataforma e condição, preço, estoque, ativação e filtros. |
| Gênero | Inclusão, alteração, duplicidade e exclusão bloqueada quando há jogos vinculados. |
| Autenticação | Cadastro, e-mail duplicado, hash de senha, login e sessão. |
| Contato | Envio autenticado, normalização do texto, vínculo ao usuário e registro da data de envio. |
| Pedido | Carrinho vazio, quantidade, itens duplicados, usuário/perfil, indisponibilidade, estoque, criação, transação, frete, total, listagem, detalhe, autorização, alteração de situação e cancelamento. |

## Regras do módulo de compras verificadas

Os testes de `PedidoService` contemplam as regras centrais do desafio:

- carrinho não vazio e quantidade de `1` a `10`;
- item repetido rejeitado;
- preço é obtido da base simulada, e não da entrada do cliente;
- produto inativo/inexistente e estoque insuficiente são rejeitados;
- pedido inicia Pendente, registra data UTC e reduz estoque;
- subtotal menor que R$ 200,00 recebe frete de R$ 8,00; a partir desse valor, frete é R$ 0,00;
- total final considera itens e frete;
- transação é confirmada somente no fluxo válido;
- cliente não consulta pedido de outra pessoa;
- cancelamento permitido repõe estoque e não pode ocorrer duas vezes.

## Execução

Na raiz do repositório, execute:

```powershell
dotnet test backend\RetroGames.WebApi.UnitTests\RetroGames.WebApi.UnitTests.csproj
```

Se a API estiver aberta e mantendo DLLs bloqueadas durante uma recompilação, pare a execução da API antes do comando. Quando os binários já estiverem atualizados, a alternativa sem recompilação é:

```powershell
dotnet test backend\RetroGames.WebApi.UnitTests\RetroGames.WebApi.UnitTests.csproj --no-build --no-restore
```

## Evidência mais recente

A suíte possui **58 testes** e foi executada com resultado verde após a implementação do frete persistido. A evidência deve ser atualizada no momento da apresentação caso o código seja modificado posteriormente.

## Limites deliberados

Estes são testes unitários: não substituem testes de Controller, banco, interface ou navegação. A responsabilidade aqui é provar cada regra de negócio com dependências controladas e repetíveis.

Na funcionalidade de mensagens, a suíte atual cobre o envio pelo Service. A listagem administrativa, a alteração do status e a exclusão ainda não possuem cenários unitários específicos documentados nesta suíte.
