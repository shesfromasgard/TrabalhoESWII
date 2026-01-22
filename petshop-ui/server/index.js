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
const { createPacientesRouter } = require('./routes/pacientes');
const { createResponsaveisRouter } = require('./routes/responsaveis');
const { createTutoresRouter } = require('./routes/tutores');
const { createUsuariosRouter } = require('./routes/usuarios');
const { createVeterinariosRouter } = require('./routes/veterinarios');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const port = Number(process.env.PORT || 3001);
const sequelize = createSequelize();
const models = initModels(sequelize);

app.use('/api/auth', createAuthRouter(models));
app.use('/api/tutores', createTutoresRouter(models));
app.use('/api/pacientes', createPacientesRouter(models));
app.use('/api/veterinarios', createVeterinariosRouter(models));
app.use('/api/responsaveis', createResponsaveisRouter(models));
app.use('/api/usuarios', createUsuariosRouter(models));
app.use('/api/agendamentos', createAgendamentosRouter(models));

app.get('/api/health', async (_req, res) => {
  try {
    await checkDatabaseConnection(sequelize);
    return res.status(200).json({
      ok: true,
      service: 'petshop-api',
      db: { ok: true, dialect: 'mysql' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    return res.status(500).json({
      ok: false,
      service: 'petshop-api',
      db: { ok: false },
      error: message,
    });
  }
});

app.listen(port, () => {
  // Não logar credenciais. Só porta e db host/name.
  const host = process.env.DB_HOST || 'localhost';
  const dbName = process.env.DB_NAME || 'petshop';
  console.log(`[petshop-api] listening on http://localhost:${port}`);
  console.log(`[petshop-api] configured for mysql://${host}/${dbName}`);
});
