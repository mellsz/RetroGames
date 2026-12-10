USE retrogames;

ALTER TABLE tb_mensagem_contato
  ADD COLUMN st_respondida TINYINT(1) NOT NULL DEFAULT 0 AFTER co_usuario;
