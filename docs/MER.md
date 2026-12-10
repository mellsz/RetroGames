# MER e modelo de dados

## Visão geral

```mermaid
erDiagram
    tb_perfil ||--o{ tb_usuario : possui
    tb_usuario ||--o{ tb_mensagem_contato : envia
    tb_usuario ||--o{ tb_pedido : realiza
    tb_condicao_jogo ||--o{ tb_jogo : classifica
    tb_plataforma ||--o{ tb_jogo : recebe
    tb_jogo ||--o{ tb_jogo_genero : possui
    tb_genero ||--o{ tb_jogo_genero : classifica
    tb_pedido ||--o{ tb_item_pedido : contem
    tb_jogo ||--o{ tb_item_pedido : vendido_em
    tb_situacao_pedido ||--o{ tb_pedido : define
```

## Tabelas

| Tabela | Chave primária | Chaves estrangeiras | Responsabilidade |
| --- | --- | --- | --- |
| `tb_perfil` | `co_perfil` | — | Perfis Administrador e Cliente. |
| `tb_usuario` | `co_seq_usuario` | `co_perfil → tb_perfil` | Conta, e-mail único, hash da senha e situação do usuário. |
| `tb_mensagem_contato` | `co_seq_mensagem_contato` | `co_usuario → tb_usuario` | Conteúdo (`ds_mensagem`), data de envio (`dt_envio`), usuário autor (`co_usuario`) e status de resposta (`st_respondida`). |
| `tb_plataforma` | `co_seq_plataforma` | — | Console/plataforma do catálogo; nome único. |
| `tb_condicao_jogo` | `co_condicao_jogo` | — | Condição de conservação do jogo. |
| `tb_genero` | `co_seq_genero` | — | Gênero do catálogo; nome único. |
| `tb_jogo` | `co_seq_jogo` | `co_plataforma → tb_plataforma`; `co_condicao_jogo → tb_condicao_jogo` | Jogo, descrição, imagem, preço, estoque, atividade e data de cadastro. |
| `tb_jogo_genero` | composta: `co_jogo`, `co_genero` | `co_jogo → tb_jogo`; `co_genero → tb_genero` | Associação muitos-para-muitos entre jogo e gênero. |
| `tb_situacao_pedido` | `co_situacao_pedido` | — | Situações Pendente, Pago, Enviado e Cancelado. |
| `tb_pedido` | `co_seq_pedido` | `co_usuario → tb_usuario`; `co_situacao_pedido → tb_situacao_pedido` | Cabeçalho do pedido: data UTC, frete e total final. |
| `tb_item_pedido` | `co_seq_item_pedido` | `co_pedido → tb_pedido`; `co_jogo → tb_jogo` | Itens do pedido, quantidade e preço unitário pago. |

## Dados financeiros do pedido

`tb_pedido.vl_total` é o valor final cobrado. `tb_pedido.vl_frete` guarda o valor de frete aplicado no momento da compra. O subtotal pode ser reconstituído pela soma de `qt_item × vl_unitario` em `tb_item_pedido`.

Isso preserva o histórico: mudanças futuras no preço de um jogo não modificam o valor pago em pedidos anteriores.

## Integridade e scripts

As chaves primárias, estrangeiras, obrigatoriedade e unicidade ficam no banco. As regras de negócio permanecem nos Services, para poderem ser testadas sem banco.

| Script | Alteração |
| --- | --- |
| `001_criar_banco_e_tabelas.sql` | Estrutura inicial do catálogo, usuários, perfis e vínculos de gênero. |
| `009_criar_tabela_mensagem_contato.sql` | Tabela de mensagens de contato. |
| `010_adicionar_imagem_ao_jogo.sql` | Coluna `ds_imagem` em jogo. |
| `011_criar_tabelas_pedido.sql` | Situações, pedido e item de pedido. |
| `012_adicionar_frete_ao_pedido.sql` | Coluna persistida `vl_frete`. |
| `013_corrigir_frete_pedidos_anteriores.sql` | Ajuste único de pedidos legados abaixo do limite de frete grátis. |
| `014_adicionar_status_mensagem_contato.sql` | Adiciona `st_respondida`, com valor inicial `0` (não respondida), às mensagens existentes e futuras. |
