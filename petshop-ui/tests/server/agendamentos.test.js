'use strict';

const express = require('express');
const request = require('supertest');
const { Op } = require('sequelize');

const { createAgendamentosRouter } = require('../../server/routes/agendamentos');

function makeApp(models) {
  const app = express();
  app.use(express.json());
  app.use('/api/agendamentos', createAgendamentosRouter(models));
  return app;
}

describe('Agendamentos routes', () => {
  test('GET /api/agendamentos -> 200 e repassa filtros básicos', async () => {
    const Agendamento = {
      findAll: jest.fn(async () => [{ id: 1 }]),
    };

    const app = makeApp({
      Agendamento,
      Paciente: function Paciente() {},
      Tutor: function Tutor() {},
      Veterinario: function Veterinario() {},
      Usuario: function Usuario() {},
    });

    const res = await request(app).get(
      '/api/agendamentos?limit=10&situacao=AGENDADO&tipoAtendimento=BANHO&inicioGte=2026-01-01T10:00:00.000Z'
    );

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [{ id: 1 }] });

    expect(Agendamento.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        limit: 10,
        where: expect.objectContaining({
          situacao: 'AGENDADO',
          tipoAtendimento: 'BANHO',
          inicio: expect.any(Object),
        }),
      })
    );

    const callArg = Agendamento.findAll.mock.calls[0][0];
    expect(callArg.where.inicio[Op.gte]).toBeInstanceOf(Date);
  });

  test('POST /api/agendamentos -> 400 quando faltam campos', async () => {
    const app = makeApp({
      Agendamento: { create: jest.fn() },
      Paciente: function Paciente() {},
      Tutor: function Tutor() {},
      Veterinario: function Veterinario() {},
      Usuario: function Usuario() {},
    });

    const res = await request(app).post('/api/agendamentos').send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('pacienteId');
  });

  test('POST /api/agendamentos -> 400 quando fim <= inicio', async () => {
    const app = makeApp({
      Agendamento: { create: jest.fn() },
      Paciente: function Paciente() {},
      Tutor: function Tutor() {},
      Veterinario: function Veterinario() {},
      Usuario: function Usuario() {},
    });

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'TOSA',
        inicio: '2026-01-01T10:00:00.000Z',
        fim: '2026-01-01T10:00:00.000Z',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('fim');
  });

  test('POST /api/agendamentos -> 201 e retorna item criado', async () => {
    const Agendamento = {
      create: jest.fn(async (payload) => ({ id: 123, ...payload })),
    };

    const app = makeApp({
      Agendamento,
      Paciente: function Paciente() {},
      Tutor: function Tutor() {},
      Veterinario: function Veterinario() {},
      Usuario: function Usuario() {},
    });

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: '2026-01-01T10:00:00.000Z',
        observacoes: 'Checkup',
      });

    expect(res.status).toBe(201);
    expect(res.body.item.id).toBe(123);
    expect(Agendamento.create).toHaveBeenCalledWith(
      expect.objectContaining({
        pacienteId: 1,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        situacao: 'AGENDADO',
      })
    );
  });
});
