'use strict';

const express = require('express');
const request = require('supertest');
const { Op } = require('sequelize');

const { createAgendamentosRouter } = require('../../server/routes/agendamentos');

function localDateTimeString(y, m1, d, hh, mm = 0, ss = 0) {
  const yyyy = String(y);
  const month = String(m1).padStart(2, '0');
  const day = String(d).padStart(2, '0');
  const h = String(hh).padStart(2, '0');
  const min = String(mm).padStart(2, '0');
  const sec = String(ss).padStart(2, '0');
  // Sem timezone para evitar flutuação por fuso horário: o Date() do Node interpreta como local.
  return `${yyyy}-${month}-${day}T${h}:${min}:${sec}`;
}

function makeModels({
  findAllImpl,
  findOneImpl,
  createImpl,
} = {}) {
  return {
    Agendamento: {
      findAll: jest.fn(findAllImpl ?? (async () => [{ id: 1 }])),
      findOne: jest.fn(findOneImpl ?? (async () => null)),
      create: jest.fn(createImpl ?? (async (payload) => ({ id: 123, ...payload }))),
    },
    Paciente: function Paciente() {},
    Tutor: function Tutor() {},
    Veterinario: function Veterinario() {},
    Responsavel: function Responsavel() {},
    Usuario: function Usuario() {},
  };
}

function makeApp(models) {
  const app = express();
  app.use(express.json());
  app.use('/api/agendamentos', createAgendamentosRouter(models));
  return app;
}

describe('Agendamentos routes', () => {
  beforeAll(() => {
    jest.useFakeTimers();
    // 22/01/2026 é quinta-feira. Fixamos um "agora" determinístico.
    jest.setSystemTime(new Date(2026, 0, 22, 9, 15, 0, 0));
  });

  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  const FUTURE_WEEKDAY_10 = localDateTimeString(2026, 1, 23, 10, 0, 0); // sex
  const FUTURE_WEEKDAY_11 = localDateTimeString(2026, 1, 23, 11, 0, 0);
  const PAST_TODAY_08 = localDateTimeString(2026, 1, 22, 8, 0, 0); // hoje 08:00 (passado)
  const WEEKEND_SAT_10 = localDateTimeString(2026, 1, 24, 10, 0, 0); // sábado
  const NOT_ON_HOUR = localDateTimeString(2026, 1, 23, 10, 30, 0);
  const TOO_EARLY = localDateTimeString(2026, 1, 23, 6, 0, 0);
  const TOO_LATE = localDateTimeString(2026, 1, 23, 19, 0, 0);

  test('GET /api/agendamentos -> 200 e repassa filtros básicos', async () => {
    const models = makeModels({
      findAllImpl: async () => [{ id: 1 }],
    });

    const app = makeApp(models);

    const inicioGte = new Date(FUTURE_WEEKDAY_10).toISOString();
    const res = await request(app).get(
      `/api/agendamentos?limit=10&situacao=AGENDADO&tipoAtendimento=BANHO&inicioGte=${encodeURIComponent(inicioGte)}`
    );

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [{ id: 1 }] });

    expect(models.Agendamento.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        limit: 10,
        where: expect.objectContaining({
          situacao: 'AGENDADO',
          tipoAtendimento: 'BANHO',
          inicio: expect.any(Object),
        }),
      })
    );

    const callArg = models.Agendamento.findAll.mock.calls[0][0];
    expect(callArg.where.inicio[Op.gte]).toBeInstanceOf(Date);
  });

  test('GET /api/agendamentos -> repassa filtro por veterinarioId e responsavelId', async () => {
    const models = makeModels({
      findAllImpl: async () => [{ id: 1 }],
    });
    const app = makeApp(models);

    const inicioGte = new Date(FUTURE_WEEKDAY_10).toISOString();
    const inicioLte = new Date(FUTURE_WEEKDAY_11).toISOString();

    const resVet = await request(app).get(
      `/api/agendamentos?limit=10&veterinarioId=7&inicioGte=${encodeURIComponent(inicioGte)}&inicioLte=${encodeURIComponent(
        inicioLte
      )}`
    );
    expect(resVet.status).toBe(200);
    const callVet = models.Agendamento.findAll.mock.calls[0][0];
    expect(callVet.where.veterinarioId).toBe(7);

    models.Agendamento.findAll.mockClear();

    const resResp = await request(app).get(
      `/api/agendamentos?limit=10&responsavelId=9&inicioGte=${encodeURIComponent(inicioGte)}&inicioLte=${encodeURIComponent(
        inicioLte
      )}`
    );
    expect(resResp.status).toBe(200);
    const callResp = models.Agendamento.findAll.mock.calls[0][0];
    expect(callResp.where.responsavelId).toBe(9);
  });

  test('POST /api/agendamentos -> 400 quando faltam campos', async () => {
    const app = makeApp(makeModels());

    const res = await request(app).post('/api/agendamentos').send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('pacienteId');
  });

  test('POST /api/agendamentos -> validações de campos/regras (tabela)', async () => {
    const app = makeApp(makeModels());

    const cases = [
      {
        name: 'tipoAtendimento inválido',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'FOO',
          inicio: FUTURE_WEEKDAY_10,
        },
        expectError: 'tipoAtendimento',
      },
      {
        name: 'inicio ausente',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
        },
        expectError: 'inicio',
      },
      {
        name: 'inicio inválido',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
          inicio: 'not-a-date',
        },
        expectError: 'inicio inválido',
      },
      {
        name: 'data/hora no passado',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
          inicio: PAST_TODAY_08,
        },
        expectError: 'passado',
      },
      {
        name: 'fim de semana não permitido',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
          inicio: WEEKEND_SAT_10,
        },
        expectError: 'segunda a sexta',
      },
      {
        name: 'horário não cheio não permitido',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
          inicio: NOT_ON_HOUR,
        },
        expectError: 'horário cheio',
      },
      {
        name: 'fora do horário (muito cedo)',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
          inicio: TOO_EARLY,
        },
        expectError: '07:00',
      },
      {
        name: 'fora do horário (muito tarde)',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
          inicio: TOO_LATE,
        },
        expectError: '07:00',
      },
      {
        name: 'VETERINARIO exige veterinarioId',
        payload: {
          pacienteId: 1,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
          inicio: FUTURE_WEEKDAY_10,
        },
        expectError: 'veterinarioId',
      },
      {
        name: 'VETERINARIO não aceita responsavelId',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          responsavelId: 5,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'VETERINARIO',
          inicio: FUTURE_WEEKDAY_10,
        },
        expectError: 'responsavelId',
      },
      {
        name: 'BANHO exige responsavelId',
        payload: {
          pacienteId: 1,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'BANHO',
          inicio: FUTURE_WEEKDAY_10,
        },
        expectError: 'responsavelId',
      },
      {
        name: 'TOSA exige responsavelId',
        payload: {
          pacienteId: 1,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'TOSA',
          inicio: FUTURE_WEEKDAY_10,
        },
        expectError: 'responsavelId',
      },
      {
        name: 'BANHO não aceita veterinarioId',
        payload: {
          pacienteId: 1,
          veterinarioId: 10,
          responsavelId: 5,
          criadoPorUsuarioId: 2,
          tipoAtendimento: 'BANHO',
          inicio: FUTURE_WEEKDAY_10,
        },
        expectError: 'veterinarioId',
      },
      {
        name: 'IDs inválidos são rejeitados',
        payload: {
          pacienteId: 0,
          veterinarioId: 'x',
          criadoPorUsuarioId: -1,
          tipoAtendimento: 'VETERINARIO',
          inicio: FUTURE_WEEKDAY_10,
        },
        expectError: 'pacienteId',
      },
    ];

    for (const tc of cases) {
      // eslint-disable-next-line no-await-in-loop
      const res = await request(app).post('/api/agendamentos').send(tc.payload);
      expect(res.status).toBe(400);
      expect(String(res.body.error)).toContain(tc.expectError);
    }
  });

  test('POST /api/agendamentos -> 201 e retorna item criado', async () => {
    const models = makeModels();
    const app = makeApp(models);

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: FUTURE_WEEKDAY_10,
        observacoes: 'Checkup',
      });

    expect(res.status).toBe(201);
    expect(res.body.item.id).toBe(123);
    expect(models.Agendamento.create).toHaveBeenCalledWith(
      expect.objectContaining({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        situacao: 'AGENDADO',
        fim: expect.any(Date),
      })
    );

    const payload = models.Agendamento.create.mock.calls[0][0];
    expect(payload.inicio).toBeInstanceOf(Date);
    expect(payload.fim).toBeInstanceOf(Date);
    expect(payload.fim.getTime() - payload.inicio.getTime()).toBe(60 * 60 * 1000);
  });

  test('POST /api/agendamentos -> 201 para BANHO/TOSA usando responsavelId', async () => {
    const models = makeModels();
    const app = makeApp(models);

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        responsavelId: 55,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'BANHO',
        inicio: FUTURE_WEEKDAY_10,
      });

    expect(res.status).toBe(201);
    const payload = models.Agendamento.create.mock.calls[0][0];
    expect(payload.responsavelId).toBe(55);
    expect(payload.veterinarioId).toBeNull();
  });

  test('POST /api/agendamentos -> 400 quando inicio está no passado', async () => {
    const app = makeApp(makeModels());

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: PAST_TODAY_08,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('passado');
  });

  test('POST /api/agendamentos -> 400 quando já existe conflito do mesmo veterinário no horário', async () => {
    const models = makeModels({
      findOneImpl: async () => ({ id: 999 }),
    });
    const app = makeApp(models);

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: FUTURE_WEEKDAY_10,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('já possui');
    expect(models.Agendamento.create).not.toHaveBeenCalled();
  });

  test('POST /api/agendamentos -> 400 quando já existe conflito do mesmo responsável no horário', async () => {
    const models = makeModels({
      findOneImpl: async () => ({ id: 999 }),
    });
    const app = makeApp(models);

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        responsavelId: 55,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'TOSA',
        inicio: FUTURE_WEEKDAY_10,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('responsável');
    expect(models.Agendamento.create).not.toHaveBeenCalled();
  });

  test('POST /api/agendamentos -> 400 quando o banco acusa duplicidade (UniqueConstraint)', async () => {
    const models = makeModels({
      createImpl: async () => {
        const err = new Error('dup');
        err.name = 'SequelizeUniqueConstraintError';
        throw err;
      },
    });
    const app = makeApp(models);

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: FUTURE_WEEKDAY_10,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('já possui');
  });

  test('POST /api/agendamentos -> 400 quando o banco acusa duplicidade (errno 1062)', async () => {
    const models = makeModels({
      createImpl: async () => {
        const err = new Error('dup');
        err.name = 'SequelizeDatabaseError';
        err.parent = { errno: 1062 };
        throw err;
      },
    });
    const app = makeApp(models);

    const res = await request(app)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        responsavelId: 55,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'BANHO',
        inicio: FUTURE_WEEKDAY_10,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('já possui');
  });

  test('POST /api/agendamentos -> 400 para erro de FK/validação do Sequelize', async () => {
    const modelsFk = makeModels({
      createImpl: async () => {
        const err = new Error('fk');
        err.name = 'SequelizeForeignKeyConstraintError';
        throw err;
      },
    });

    const appFk = makeApp(modelsFk);
    const resFk = await request(appFk)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: FUTURE_WEEKDAY_10,
      });

    expect(resFk.status).toBe(400);
    expect(resFk.body.error).toContain('FK');

    const modelsVal = makeModels({
      createImpl: async () => {
        const err = new Error('val');
        err.name = 'SequelizeValidationError';
        err.errors = [{ message: 'Dados inválidos X' }];
        throw err;
      },
    });
    const appVal = makeApp(modelsVal);
    const resVal = await request(appVal)
      .post('/api/agendamentos')
      .send({
        pacienteId: 1,
        veterinarioId: 10,
        criadoPorUsuarioId: 2,
        tipoAtendimento: 'VETERINARIO',
        inicio: FUTURE_WEEKDAY_10,
      });

    expect(resVal.status).toBe(400);
    expect(resVal.body.error).toContain('Dados inválidos X');
  });
});
