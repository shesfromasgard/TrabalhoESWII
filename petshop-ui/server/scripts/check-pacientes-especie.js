'use strict';

const path = require('node:path');

// Carrega variáveis do server/.env (mesmo padrão do server/index.js)
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { createSequelize, checkDatabaseConnection } = require('../db');

async function main() {
  const sequelize = createSequelize();

  try {
    await checkDatabaseConnection(sequelize);

    const [rows] = await sequelize.query(
      `
      SELECT
        TABLE_SCHEMA,
        TABLE_NAME,
        COLUMN_NAME,
        DATA_TYPE,
        COLUMN_TYPE,
        IS_NULLABLE,
        COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'pacientes'
        AND COLUMN_NAME = 'especie'
      LIMIT 1;
      `
    );

    const info = Array.isArray(rows) ? rows[0] : null;

    if (!info) {
      console.log('[check] Coluna pacientes.especie não encontrada no schema atual.');
      process.exitCode = 2;
      return;
    }

    console.log('[check] pacientes.especie');
    console.log(`  schema:   ${info.TABLE_SCHEMA}`);
    console.log(`  type:     ${info.DATA_TYPE}`);
    console.log(`  colType:  ${info.COLUMN_TYPE}`);
    console.log(`  nullable: ${info.IS_NULLABLE}`);
    console.log(`  default:  ${info.COLUMN_DEFAULT}`);

    const dataType = String(info.DATA_TYPE || '').toLowerCase();
    const columnType = String(info.COLUMN_TYPE || '');

    if (dataType === 'enum') {
      const hasPassarinho = columnType.toUpperCase().includes('PASSARINHO');

      if (hasPassarinho) {
        console.log('[check] OK: enum já inclui PASSARINHO.');
        return;
      }

      console.log('[check] ATENÇÃO: enum NÃO inclui PASSARINHO.');
      console.log('[check] Sugestão de migração (ajuste a lista se sua enum atual for diferente):');
      console.log(
        "ALTER TABLE pacientes MODIFY COLUMN especie ENUM('CACHORRO','GATO','PASSARINHO','OUTRO') NOT NULL;"
      );
      process.exitCode = 3;
      return;
    }

    console.log('[check] Nota: a coluna não é ENUM.');
    console.log('[check] Se for VARCHAR/TEXT, o banco provavelmente aceitará PASSARINHO sem ALTER.');
    console.log('[check] Se você quiser restringir, considere converter para ENUM com um ALTER TABLE apropriado.');
  } finally {
    await sequelize.close();
  }
}

// eslint-disable-next-line unicorn/prefer-top-level-await
main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  // eslint-disable-next-line no-console
  console.error('[check] erro:', message);
  process.exitCode = 1;
});
