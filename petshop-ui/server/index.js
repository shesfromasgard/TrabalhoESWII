'use strict';

const path = require('node:path');

// Carrega variáveis do server/.env (não do app Expo)
// Isso evita conflito com env do Metro e mantém credenciais fora do bundle.
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

const { createSequelize, checkDatabaseConnection } = require('./db');
const { initModels } = require('./models');
const { createAuthRouter } = require('./routes/auth');
const { createAgendamentosRouter } = require('./routes/agendamentos');
const { createTutoresRouter } = require('./routes/tutores');
const { createPacientesRouter } = require('./routes/pacientes');
const { createVeterinariosRouter } = require('./routes/veterinarios');
const { createResponsaveisRouter } = require('./routes/responsaveis');
const { createUsuariosRouter } = require('./routes/usuarios');
const { ensureDefaultUsuario } = require('./seed');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const startup = {
  startedAt: new Date().toISOString(),
  pid: process.pid,
  dbOk: false,
  synced: false,
  seeded: false,
};

const port = Number(process.env.PORT || 3001);
const sequelize = createSequelize();
const models = initModels(sequelize);

app.use('/api/auth', createAuthRouter(models));
app.use('/api/agendamentos', createAgendamentosRouter(models));
app.use('/api/tutores', createTutoresRouter(models));
app.use('/api/pacientes', createPacientesRouter(models));
app.use('/api/veterinarios', createVeterinariosRouter(models));
app.use('/api/responsaveis', createResponsaveisRouter(models));
app.use('/api/usuarios', createUsuariosRouter(models));

app.get('/api/health', async (_req, res) => {
  try {
    await checkDatabaseConnection(sequelize);
    startup.dbOk = true;
    return res.status(200).json({
      ok: true,
      service: 'petshop-api',
      pid: startup.pid,
      startedAt: startup.startedAt,
      features: {
        tutores: true,
        pacientes: true,
        veterinarios: true,
        agendamentos: true,
      },
      startup: {
        dbOk: startup.dbOk,
        synced: startup.synced,
        seeded: startup.seeded,
      },
      db: { ok: true, dialect: 'mysql' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    return res.status(500).json({
      ok: false,
      service: 'petshop-api',
      pid: startup.pid,
      startedAt: startup.startedAt,
      startup: {
        dbOk: startup.dbOk,
        synced: startup.synced,
        seeded: startup.seeded,
      },
      db: { ok: false },
      error: message,
    });
  }
});

async function start() {
  try {
    await checkDatabaseConnection(sequelize);
    startup.dbOk = true;
    await sequelize.sync();
    startup.synced = true;
    await ensureDefaultUsuario(models);
    startup.seeded = true;

    const server = app.listen(port, () => {
      // Não logar credenciais. Só porta e db host/name.
      const host = process.env.DB_HOST || 'localhost';
      const dbName = process.env.DB_NAME || 'petshop';
      console.log(`[petshop-api] listening on http://localhost:${port}`);
      console.log(`[petshop-api] configured for mysql://${host}/${dbName}`);
    });

    server.on('error', (err) => {
      // eslint-disable-next-line no-console
      console.error('[petshop-api] server error', err);
      process.exitCode = 1;
    });

    server.on('close', () => {
      // eslint-disable-next-line no-console
      console.error('[petshop-api] server closed unexpectedly');
      process.exitCode = 1;
    });

    process.on('uncaughtException', (err) => {
      // eslint-disable-next-line no-console
      console.error('[petshop-api] uncaughtException', err);
      process.exitCode = 1;
    });

    process.on('unhandledRejection', (reason) => {
      // eslint-disable-next-line no-console
      console.error('[petshop-api] unhandledRejection', reason);
      process.exitCode = 1;
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[petshop-api] failed to start', error);
    process.exitCode = 1;
  }
}

// eslint-disable-next-line unicorn/prefer-top-level-await
void start();
