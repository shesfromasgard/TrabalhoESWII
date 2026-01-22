-- Migração manual (MySQL) para permitir PASSARINHO em pacientes.especie
-- Rode no seu cliente MySQL apontando para o DB correto.
--
-- Observação: isso só é necessário se a coluna for ENUM.

ALTER TABLE pacientes
  MODIFY COLUMN especie ENUM('CACHORRO','GATO','PASSARINHO','OUTRO') NOT NULL;
