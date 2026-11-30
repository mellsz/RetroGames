USE retrogames;

ALTER TABLE tb_pedido
  ADD COLUMN vl_frete DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER vl_total;
