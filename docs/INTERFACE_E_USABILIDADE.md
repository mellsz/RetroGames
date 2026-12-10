# Interface, responsividade e usabilidade

## Responsividade

O frontend preserva a composição de desktop e adiciona regras próprias para telas menores. As telas prioritárias — catálogo, carrinho, finalização, Meus pedidos, administração, autenticação e introdução arcade — devem ser demonstradas em pelo menos duas larguras.

| Cenário | Largura de referência | Comportamento esperado |
| --- | --- | --- |
| Celular | 360 px | Navegação por menu compacto; cards empilhados ou em grade adequada; botões alcançáveis; nenhum conteúdo horizontalmente cortado. |
| Desktop | 1366 px | Cabeçalho completo, colunas laterais e composição visual original preservada. |

Checklist de validação manual:

1. Abrir catálogo, detalhe de jogo, carrinho e finalização em 360 px e confirmar que preço, quantidade e ações continuam visíveis.
2. Abrir Meus pedidos e detalhes administrativos em 360 px, expandir um pedido e validar situação, itens, frete e total.
3. Abrir Login/Cadastro e Intro Screen em 360 px, testar Enter e clique para entrar no início do site.
4. Repetir os fluxos em 1366 px e confirmar que as regras mobile não alteram o layout desktop.

## Heurísticas de Nielsen aplicadas

| Heurística | Evidência no RetroGames |
| --- | --- |
| Visibilidade do estado do sistema | Contador do carrinho, situação do pedido, badges de estoque, totais e feedback de ações mostram o que está ocorrendo. |
| Correspondência com o mundo real | Linguagem de loja: carrinho, subtotal, frete, pedido, catálogo, disponibilidade e condição do jogo. |
| Controle e liberdade | Ações de voltar ao catálogo/carrinho, remoção de itens e cancelamento de pedido pendente dão saída clara dos fluxos. |
| Consistência e padrões | Cores, bordas, botões, badges, campos e ícones seguem a mesma identidade arcade nas telas. |
| Prevenção de erros | Itens esgotados não são compráveis, quantidade é limitada e o servidor valida estoque/preço novamente. |
| Reconhecimento em vez de memorização | Filtros, dados de plataforma, badges e resumo expandido deixam contexto e ações aparentes. |
| Flexibilidade e eficiência | Busca, filtros, atalhos administrativos e fluxo compacto de pedido aceleram tarefas recorrentes. |
| Estética e design minimalista | Cada tela mostra primeiro a informação necessária ao objetivo atual, mantendo o visual próprio do projeto. |
| Ajuda para reconhecer e recuperar erros | Respostas de validação e mensagens de conflito orientam casos como estoque insuficiente, duplicidade e autorização. |
| Ajuda e documentação | Páginas Contato, FAQ/Principais dúvidas e esta pasta `docs/` oferecem apoio a usuários e avaliadores. |

## Acessibilidade e movimento

- Elementos interativos possuem texto compreensível e ícones acompanhados de contexto visual.
- O contraste foi priorizado entre texto, fundo escuro e ações principais.
- A Intro Screen respeita preferência de redução de movimento para que efeitos de arcade não prejudiquem a navegação.
- A avaliação final deve incluir teste de teclado em login, formulários, carrinho e tela de introdução.

## Mensagens de clientes no painel administrativo

- O formulário de contato da página inicial e da página Contato envia mensagens de usuários autenticados, associadas à conta e com o assunto incluído no conteúdo.
- A tela **Mensagens de clientes** apresenta nome, e-mail, data, assunto, conteúdo e status de cada mensagem.
- Filtros separam todas, não respondidas e respondidas; a busca considera cliente, e-mail e conteúdo.
- O administrador pode marcar a mensagem como respondida ou não respondida e excluí-la. A tela apresenta estados de carregamento, lista vazia, erro e confirmação da ação.
