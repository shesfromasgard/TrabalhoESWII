'use strict';

const express = require('express');
const { ValidationError, UniqueConstraintError } = require('sequelize');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

function createTutoresRouter(models) {
  const router = express.Router();
  const { Tutor } = models;

  router.get('/', async (req, res) => {
    try {
      const limit = Math.min(Number(req.query.limit ?? 100) || 100, 500);
      const ativo = req.query.ativo;

      const where = {};
      if (ativo === 'true') where.ativo = true;
      if (ativo === 'false') where.ativo = false;

      const items = await Tutor.findAll({
        where,
        limit,
        order: [['id', 'DESC']],
      });

      return res.json({ items });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error';
      return res.status(500).json({ error: message });
    }
  });

  router.post('/', async (req, res) => {
    try {
      const { nome, email, telefone, documento, endereco } = req.body ?? {};

      if (!isNonEmptyString(nome)) {
        return res.status(400).json({ error: 'nome é obrigatório.' });
      }

      const created = await Tutor.create({
        nome: nome.trim(),
        email: isNonEmptyString(email) ? normalizeEmail(email) : null,
        telefone: isNonEmptyString(telefone) ? String(telefone).trim() : null,
        documento: isNonEmptyString(documento) ? String(documento).trim() : null,
        endereco: isNonEmptyString(endereco) ? String(endereco).trim() : null,
        ativo: true,
      });

      return res.status(201).json({ item: created });
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        return res.status(409).json({ error: 'Conflito de unicidade.' });
      }
      if (error instanceof ValidationError) {
        return res.status(400).json({ error: error.errors?.[0]?.message ?? 'Dados inválidos.' });
      }
      if (error && error.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({ error: 'Relacionamento inválido (FK).' });
      }
      const message = error instanceof Error ? error.message : 'unknown error';
      return res.status(500).json({ error: message });
    }
  });

  return router;
}

module.exports = {
  createTutoresRouter,
};
