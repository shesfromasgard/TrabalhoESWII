-- Migração manual (MySQL) para:
-- 1) remover duplicatas de agendamentos por profissional+inicio (mantém o menor id)
-- 2) garantir no BANCO que não existam 2 agendamentos no mesmo horário para o mesmo profissional
--
-- Rode no MySQL Workbench apontando para o DB correto.
-- Recomendado: faça um backup antes.

START TRANSACTION;

-- Se o Workbench estiver com SQL_SAFE_UPDATES ligado, este comando evita bloqueio do DELETE.
SET @OLD_SQL_SAFE_UPDATES = @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;

-- ==============================
-- Diagnóstico (ANTES)
-- ==============================
SELECT 'Duplicatas por veterinario_id+inicio (ANTES)' AS info;
SELECT veterinario_id, inicio, COUNT(*) AS c
FROM agendamentos
WHERE veterinario_id IS NOT NULL
GROUP BY veterinario_id, inicio
HAVING c > 1
ORDER BY c DESC, veterinario_id, inicio;

SELECT 'Duplicatas por responsavel_id+inicio (ANTES)' AS info;
SELECT responsavel_id, inicio, COUNT(*) AS c
FROM agendamentos
WHERE responsavel_id IS NOT NULL
GROUP BY responsavel_id, inicio
HAVING c > 1
ORDER BY c DESC, responsavel_id, inicio;

-- ==============================
-- Limpeza: manter apenas o menor id em cada (profissional_id, inicio)
-- ==============================
-- Veterinário
DELETE a
FROM agendamentos a
JOIN agendamentos b
  ON a.veterinario_id = b.veterinario_id
 AND a.inicio = b.inicio
 AND a.veterinario_id IS NOT NULL
 AND a.id > b.id;

-- Responsável (banho/tosa)
DELETE a
FROM agendamentos a
JOIN agendamentos b
  ON a.responsavel_id = b.responsavel_id
 AND a.inicio = b.inicio
 AND a.responsavel_id IS NOT NULL
 AND a.id > b.id;

-- ==============================
-- Diagnóstico (DEPOIS)
-- ==============================
SELECT 'Duplicatas por veterinario_id+inicio (DEPOIS)' AS info;
SELECT veterinario_id, inicio, COUNT(*) AS c
FROM agendamentos
WHERE veterinario_id IS NOT NULL
GROUP BY veterinario_id, inicio
HAVING c > 1
ORDER BY c DESC, veterinario_id, inicio;

SELECT 'Duplicatas por responsavel_id+inicio (DEPOIS)' AS info;
SELECT responsavel_id, inicio, COUNT(*) AS c
FROM agendamentos
WHERE responsavel_id IS NOT NULL
GROUP BY responsavel_id, inicio
HAVING c > 1
ORDER BY c DESC, responsavel_id, inicio;

-- ==============================
-- Criar UNIQUE indexes (idempotente)
-- ==============================
-- MySQL não tem CREATE INDEX IF NOT EXISTS, então usamos information_schema + prepared statement.

-- UNIQUE (responsavel_id, inicio)
SET @idx_resp := (
  SELECT COUNT(1)
  FROM information_schema.statistics
  WHERE table_schema = DATABASE()
    AND table_name = 'agendamentos'
    AND index_name = 'ux_agendamentos_responsavel_inicio'
);
SET @sql_resp := IF(
  @idx_resp = 0,
  'CREATE UNIQUE INDEX ux_agendamentos_responsavel_inicio ON agendamentos (responsavel_id, inicio)',
  'SELECT "Index ux_agendamentos_responsavel_inicio já existe"'
);
PREPARE stmt_resp FROM @sql_resp;
EXECUTE stmt_resp;
DEALLOCATE PREPARE stmt_resp;

-- UNIQUE (veterinario_id, inicio)
SET @idx_vet := (
  SELECT COUNT(1)
  FROM information_schema.statistics
  WHERE table_schema = DATABASE()
    AND table_name = 'agendamentos'
    AND index_name = 'ux_agendamentos_veterinario_inicio'
);
SET @sql_vet := IF(
  @idx_vet = 0,
  'CREATE UNIQUE INDEX ux_agendamentos_veterinario_inicio ON agendamentos (veterinario_id, inicio)',
  'SELECT "Index ux_agendamentos_veterinario_inicio já existe"'
);
PREPARE stmt_vet FROM @sql_vet;
EXECUTE stmt_vet;
DEALLOCATE PREPARE stmt_vet;

-- Restaurar SQL_SAFE_UPDATES
SET SQL_SAFE_UPDATES = @OLD_SQL_SAFE_UPDATES;

COMMIT;
