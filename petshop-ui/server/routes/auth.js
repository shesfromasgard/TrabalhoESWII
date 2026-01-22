'use strict';

const express = require('express');
const { ValidationError, UniqueConstraintError } = require('sequelize');

const { hashPassword, verifyPassword } = require('../lib/password');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function sanitizeUsuario(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    perfil: usuario.perfil,
    ativo: usuario.ativo,
  };
}

function createAuthRouter(models) {
  const router = express.Router();
  const { Usuario } = models;

  // Cadastro simples (sem JWT por enquanto)
  router.post('/register', async (req, res) => {
    try {
      const { nome, email, senha, perfil } = req.body ?? {};

      if (!isNonEmptyString(nome)) {
        return res.status(400).json({ ok: false, error: 'Nome é obrigatório' });
      }
      if (!isNonEmptyString(email)) {
        return res.status(400).json({ ok: false, error: 'E-mail é obrigatório' });
      }
      if (!isNonEmptyString(senha)) {
        return res.status(400).json({ ok: false, error: 'Senha é obrigatória' });
      }

      const normalizedEmail = normalizeEmail(email);
      const senhaHash = await hashPassword(senha);

      const created = await Usuario.create({
        nome: nome.trim(),
        email: normalizedEmail,
        senhaHash,
        perfil: perfil === 'ADMIN' ? 'ADMIN' : 'RECEPCAO',
        ativo: true,
      });

      return res.status(201).json({ ok: true, usuario: sanitizeUsuario(created) });
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        return res.status(409).json({ ok: false, error: 'E-mail já cadastrado' });
      }
      if (error instanceof ValidationError) {
        return res.status(400).json({ ok: false, error: 'Dados inválidos' });
      }
      const message = error instanceof Error ? error.message : 'unknown error';
      return res.status(500).json({ ok: false, error: message });
    }
  });

  // Login simples (sem JWT por enquanto)
  router.post('/login', async (req, res) => {
    try {
      const { email, senha } = req.body ?? {};

      if (!isNonEmptyString(email) || !isNonEmptyString(senha)) {
        return res.status(400).json({ ok: false, error: 'E-mail e senha são obrigatórios' });
      }

      const normalizedEmail = normalizeEmail(email);

      const usuario = await Usuario.findOne({ where: { email: normalizedEmail, ativo: true } });
      if (!usuario) {
        return res.status(401).json({ ok: false, error: 'Credenciais inválidas' });
      }

      const ok = await verifyPassword(senha, usuario.senhaHash);
      if (!ok) {
        return res.status(401).json({ ok: false, error: 'Credenciais inválidas' });
      }

      return res.status(200).json({ ok: true, usuario: sanitizeUsuario(usuario) });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error';
      return res.status(500).json({ ok: false, error: message });
    }
  });

  return router;
}

module.exports = {
  createAuthRouter,
};
