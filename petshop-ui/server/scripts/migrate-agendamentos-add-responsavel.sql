-- Migração manual (MySQL) para permitir responsável em agendamentos (banho/tosa)
-- Rode no MySQL Workbench apontando para o DB correto.

ALTER TABLE agendamentos
  ADD COLUMN responsavel_id BIGINT UNSIGNED NULL;

-- FK opcional (se desejar):
-- ALTER TABLE agendamentos
--   ADD CONSTRAINT fk_agendamentos_responsavel
--   FOREIGN KEY (responsavel_id) REFERENCES responsaveis(id);

-- Índice ajuda nas checagens de conflito por hora:
-- IMPORTANTE:
-- Como o sistema agenda sempre "em hora cheia" e duração fixa de 1h,
-- um UNIQUE (profissional_id, inicio) garante no banco que não exista 2 agendamentos
-- no mesmo horário para o mesmo profissional.
--
-- Se já existirem duplicatas no banco, o CREATE UNIQUE INDEX vai falhar.

CREATE UNIQUE INDEX ux_agendamentos_responsavel_inicio ON agendamentos (responsavel_id, inicio);
CREATE UNIQUE INDEX ux_agendamentos_veterinario_inicio ON agendamentos (veterinario_id, inicio);
