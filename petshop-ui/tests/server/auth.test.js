'use strict';

const express = require('express');
const request = require('supertest');

jest.mock('../../server/lib/password', () => ({
  hashPassword: jest.fn(async (plain) => `HASH(${plain})`),
  verifyPassword: jest.fn(async (plain, hash) => hash === `HASH(${plain})`),
}));

const { createAuthRouter } = require('../../server/routes/auth');

function makeApp({ Usuario }) {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', createAuthRouter({ Usuario }));
  return app;
}

describe('Auth routes (entrada do usuário)', () => {
  test('POST /api/auth/login -> 400 quando faltam campos', async () => {
    const app = makeApp({
      Usuario: {
        findOne: jest.fn(),
      },
    });

    const res = await request(app).post('/api/auth/login').send({ email: 'a@a.com' });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  test('POST /api/auth/login -> 401 quando usuário não existe/ativo', async () => {
    const app = makeApp({
      Usuario: {
        findOne: jest.fn(async () => null),
      },
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'naoexiste@petshop.com', senha: '123456' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ ok: false, error: 'Credenciais inválidas' });
  });

  test('POST /api/auth/login -> 401 quando senha está incorreta', async () => {
    const app = makeApp({
      Usuario: {
        findOne: jest.fn(async () => ({
          id: 1,
          nome: 'Teste',
          email: 'teste@petshop.com',
          perfil: 'RECEPCAO',
          ativo: true,
          senhaHash: 'HASH(outra)',
        })),
      },
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'teste@petshop.com', senha: '123456' });

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
  });

  test('POST /api/auth/login -> 200 quando credenciais corretas (retorna usuário sanitizado)', async () => {
    const app = makeApp({
      Usuario: {
        findOne: jest.fn(async () => ({
          id: 1,
          nome: 'Teste',
          email: 'teste@petshop.com',
          perfil: 'RECEPCAO',
          ativo: true,
          senhaHash: 'HASH(123456)',
        })),
      },
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'teste@petshop.com', senha: '123456' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.usuario).toEqual({
      id: 1,
      nome: 'Teste',
      email: 'teste@petshop.com',
      perfil: 'RECEPCAO',
      ativo: true,
    });
    expect(res.body.usuario.senhaHash).toBeUndefined();
    expect(res.body.usuario.senha_hash).toBeUndefined();
  });

  test('POST /api/auth/register -> 201 e não retorna hash', async () => {
    const created = {
      id: 10,
      nome: 'Fulano',
      email: 'fulano@petshop.com',
      perfil: 'RECEPCAO',
      ativo: true,
      senhaHash: 'HASH(123456)',
    };

    const Usuario = {
      create: jest.fn(async () => created),
      findOne: jest.fn(),
    };

    const app = makeApp({ Usuario });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Fulano', email: 'FULANO@PETSHOP.COM', senha: '123456' });

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.usuario).toEqual({
      id: 10,
      nome: 'Fulano',
      email: 'fulano@petshop.com',
      perfil: 'RECEPCAO',
      ativo: true,
    });

    expect(Usuario.create).toHaveBeenCalledWith(
      expect.objectContaining({
        nome: 'Fulano',
        email: 'fulano@petshop.com',
      })
    );
  });
});
