USE retrogames;

UPDATE tb_pedido AS pedido
INNER JOIN (
  SELECT co_pedido, SUM(qt_item * vl_unitario) AS subtotal
  FROM tb_item_pedido
  GROUP BY co_pedido
) AS itens ON itens.co_pedido = pedido.co_seq_pedido
SET pedido.vl_frete = 8.00,
    pedido.vl_total = itens.subtotal + 8.00
WHERE pedido.vl_frete = 0.00
  AND itens.subtotal < 200.00;
