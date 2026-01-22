'use strict';

const express = require('express');
const request = require('supertest');

const { createPacientesRouter } = require('../../server/routes/pacientes');

function makeApp(models) {
  const app = express();
  app.use(express.json());
  app.use('/api/pacientes', createPacientesRouter(models));
  return app;
}

function toIsoDateOnlyLocal(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

describe('Pacientes routes', () => {
  test('POST /api/pacientes -> 400 quando nascimento está no futuro', async () => {
    const Paciente = {
      create: jest.fn(async () => ({ id: 1 })),
    };

    const Tutor = {
      findByPk: jest.fn(async () => ({ id: 1 })),
    };

    const app = makeApp({ Paciente, Tutor });

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const res = await request(app)
      .post('/api/pacientes')
      .send({
        tutorId: 1,
        nome: 'Luna',
        especie: 'GATO',
        raca: null,
        sexo: 'FEMEA',
        nascimento: toIsoDateOnlyLocal(tomorrow),
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('futuro');
    expect(Paciente.create).not.toHaveBeenCalled();
  });
});
