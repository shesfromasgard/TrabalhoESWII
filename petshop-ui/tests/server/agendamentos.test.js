'use strict';

const express = require('express');
const request = require('supertest');
const { Op } = require('sequelize');

const { createAgendamentosRouter } = require('../../server/routes/agendamentos');

function nextWeekdayLocalDateTimeString(hour) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(hour, 0, 0, 0);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:00:00`;
}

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
      Responsavel: function Responsavel() {},
      Usuario: function Usuario() {},
    });

    const inicioGte = new Date(nextWeekdayLocalDateTimeString(10)).toISOString();
    const res = await request(app).get(
      `/api/agendamentos?limit=10&situacao=AGENDADO&tipoAtendimento=BANHO&inicioGte=${encodeURIComponent(inicioGte)}`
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
      Responsavel: function Responsavel() {},
      Usuario: function Usuario() {},
    });

    const res = await request(app).post('/api/agendamentos').send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('pacienteId');
  });

  test('POST /api/agendamentos -> 400 quando TOSA sem responsavelId', async () => {
    const app = makeApp({
      Agendamento: { create: jest.fn(), findOne: jest.fn(async () => null) },
      Paciente: function Paciente() {},
      Tutor: function Tutor() {},
      Veterinario: function Veterinario() {},
      Responsavel: function Responsavel() {},
      Usuario: function Usuario() {},
    });

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'TOSA',
        inicio: nextWeekdayLocalDateTimeString(10),
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('responsavelId');
  });

  test('POST /api/agendamentos -> 201 e retorna item criado', async () => {
    const Agendamento = {
      create: jest.fn(async (payload) => ({ id: 123, ...payload })),
      findOne: jest.fn(async () => null),
    };

    const app = makeApp({
      Agendamento,
      Paciente: function Paciente() {},
      Tutor: function Tutor() {},
      Veterinario: function Veterinario() {},
      Responsavel: function Responsavel() {},
      Usuario: function Usuario() {},
    });

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        // sem timezone para evitar flutuação por fuso horário no teste
        inicio: nextWeekdayLocalDateTimeString(10),
        observacoes: 'Checkup',
      });

    expect(res.status).toBe(201);
    expect(res.body.item.id).toBe(123);
    expect(Agendamento.create).toHaveBeenCalledWith(
      expect.objectContaining({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        situacao: 'AGENDADO',
        fim: expect.any(Date),
      })
    );
  });

  test('POST /api/agendamentos -> 400 quando inicio está no passado', async () => {
    const app = makeApp({
      Agendamento: { create: jest.fn(), findOne: jest.fn(async () => null) },
      Paciente: function Paciente() {},
      Tutor: function Tutor() {},
      Veterinario: function Veterinario() {},
      Responsavel: function Responsavel() {},
      Usuario: function Usuario() {},
    });

    const past = new Date();
    past.setHours(10, 0, 0, 0);
    past.setDate(past.getDate() - 1);
    while (past.getDay() === 0 || past.getDay() === 6) {
      past.setDate(past.getDate() - 1);
    }

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: past.toISOString(),
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('passado');
  });

  test('POST /api/agendamentos -> 400 quando já existe conflito do mesmo veterinário no horário', async () => {
    const Agendamento = {
      create: jest.fn(async (payload) => ({ id: 1, ...payload })),
      findOne: jest.fn(async () => ({ id: 999 })),
    };

    const app = makeApp({
      Agendamento,
      Paciente: function Paciente() {},
      Tutor: function Tutor() {},
      Veterinario: function Veterinario() {},
      Responsavel: function Responsavel() {},
      Usuario: function Usuario() {},
    });

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: nextWeekdayLocalDateTimeString(10),
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('já possui');
    expect(Agendamento.create).not.toHaveBeenCalled();
  });
});
