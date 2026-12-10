# Rastreabilidade e sprint

## 7.1 Matriz de rastreabilidade do módulo de compras

Esta matriz conecta cada requisito do desafio à implementação entregue. Os caminhos são relativos à raiz do repositório.

| Requisito | Backend e dados | Tela / frontend | Testes | Evidência de histórico | Situação |
| --- | --- | --- | --- | --- | --- |
| C01 — Cadastro | `AutenticacaoService`, `AutenticacaoController`, `tb_usuario`, `tb_perfil` | Login e Cadastro | testes de autenticação | `f2b12d7`, `a0955f1` | Concluído |
| C02 — Sessão e perfil | autenticação por cookie e regras de perfil nos Controllers/Services | menu condicional, rotas protegidas e administração | testes de autenticação e autorização de pedidos | `f2b12d7`, `4de0195` | Concluído |
| C03 — Carrinho | validação definitiva no `PedidoService` | `CarrinhoContext`, Catálogo, Detalhe e Carrinho; `localStorage` | testes de quantidade, itens e disponibilidade | `f2b12d7`, `6dd5b85` | Concluído |
| C04 — Finalização | `PedidoService`, `PedidoController`, `tb_pedido`, `tb_item_pedido`, transação e frete | Finalizar pedido | testes de pedido, estoque, preço, transação e frete | `f2b12d7`, `378d4a0`, `aa0baf9` | Concluído |
| C05 — Meus pedidos | consulta por usuário autenticado e ordenação | `MeusPedidos` | testes de listagem e autorização | `f2b12d7`, `6dd5b85` | Concluído |
| C06 — Detalhe do pedido | consulta por id com verificação de proprietário/admin | expansão em Meus pedidos e detalhe administrativo | testes de pedido inexistente e acesso negado | `f2b12d7`, `0ebe08a` | Concluído |
| C07 — Gestão de pedidos | listagem, situações e alteração em `PedidoService` / `SituacaoPedidoController` | Gestão de pedidos e detalhe administrativo | testes de situação e cancelamento | `f2b12d7`, `0ebe08a`, `aa0baf9` | Concluído |
| C08 — Gêneros | `GeneroService`, `GeneroController`, `tb_genero`, `tb_jogo_genero` | Gestão de gêneros | testes de duplicidade e dependência | `f2b12d7`, `3820d99`, `378d4a0` | Concluído |

### Funcionalidade complementar — Mensagens de contato

Este fluxo foi acrescentado ao produto e é rastreado à parte da matriz acadêmica C01–C08.

| Parte do fluxo | Implementação | Evidência de teste documentada |
| --- | --- | --- |
| Envio autenticado | `MensagemContatoController`, `MensagemContatoService`, `tb_mensagem_contato`; formulários em `Inicio` e `Contato` | Testes de autenticação, normalização do conteúdo, vínculo ao usuário e data de envio em `MensagemContatoServiceTests`. |
| Gestão administrativa | `GET /api/MensagemContato`, `PUT /api/MensagemContato/{id}/status`, `DELETE /api/MensagemContato/{id}`; tela `AdminMensagens` | Sem cenários unitários específicos para listagem, alteração do status ou exclusão na suíte atual. |
| Persistência e status | `009_criar_tabela_mensagem_contato.sql` e `014_adicionar_status_mensagem_contato.sql` | Coluna `st_respondida`, iniciada em `0` para mensagens não respondidas. |

### Dependências documentadas

- Modelo de tabelas e vínculos: [MER.md](MER.md).
- Contrato de rotas e acesso: [ENDPOINTS.md](ENDPOINTS.md).
- Regras e erros: [REGRAS_DE_NEGOCIO.md](REGRAS_DE_NEGOCIO.md).
- Estratégia e prova unitária: [TESTES.md](TESTES.md).
- Critérios de aceite por história: [USER_STORIES.md](USER_STORIES.md).

## Dados acadêmicos do projeto

| Campo | Registro |
| --- | --- |
| Projeto | RetroGames — loja de jogos retrô |
| Disciplina | Gestão do Ciclo de Vida da Aplicação |
| Autoria identificada no produto | Mell Dias Vieira |
| Escopo do desafio | Versão completa: compras, detalhe/gestão de pedidos e gêneros |
| Data-limite indicada no desafio | 29/11 |

## Registro obrigatório da sprint

O código pode comprovar a implementação, mas não consegue comprovar sozinho a existência de um quadro compartilhado com o professor. Preencha esta seção antes da entrega e mantenha o link acessível ao docente.

| Item exigido | Registro a preencher pelo grupo |
| --- | --- |
| Ferramenta da sprint | `PREENCHER` (por exemplo: Trello, GitHub Projects ou Jira) |
| Link do quadro compartilhado | `PREENCHER — URL com acesso do professor` |
| Objetivo da sprint | Entregar o módulo completo de compras, pedido, gestão administrativa e gêneros com testes e interface responsiva. |
| Data de início | `PREENCHER` |
| Data de término | `PREENCHER — até 29/11` |
| Integrantes e responsáveis | `PREENCHER` |
| Acesso do professor confirmado em | `PREENCHER` |

### Estrutura mínima de cartões no quadro

Crie ou confirme um cartão para cada `C01`–`C08`. Cada cartão deve conter:

1. história no formato “Como [perfil], quero [ação], para [benefício]”;
2. critérios de aceite, incluindo regras, situações e códigos de erro aplicáveis;
3. tarefas técnicas: tabela/migração, endpoint, Service, testes e tela;
4. responsável, estado (`To do`, `Doing` ou `Done`) e referência ao commit;
5. evidência de revisão ou validação quando houver.

Os commits de referência na matriz acima ajudam a preencher o campo de evidência. O ideal é que cartões futuros usem diretamente o identificador da história no título ou na mensagem do commit, por exemplo `C04: validar estoque na finalização`.

## Roteiro de demonstração

1. Cadastrar um cliente e confirmar sessão criada.
2. Mostrar o menu de Cliente; autenticar como administrador e demonstrar o menu administrativo.
3. Adicionar jogo disponível ao carrinho, ajustar quantidade e validar o resumo.
4. Criar um pedido abaixo de R$ 200,00 e comprovar frete de R$ 8,00; criar/mostrar pedido a partir do limite com frete grátis.
5. Abrir Meus pedidos e conferir itens, subtotal, frete, total e cancelamento.
6. Abrir Gestão de pedidos como administrador, filtrar/alterar situação e ver os itens/capas corretos.
7. Demonstrar criação, edição e bloqueio de exclusão de gênero associado.
8. Executar a suíte de testes e mostrar a passagem dos 58 testes.
9. Repetir ao menos catálogo, carrinho e pedido em 360 px e 1366 px.
