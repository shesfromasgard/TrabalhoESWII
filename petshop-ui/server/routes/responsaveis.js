'use strict';

const express = require('express');
const { ValidationError } = require('sequelize');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateCreateResponsavelBody(body) {
  const { nome, email, telefone } = body ?? {};

  if (!isNonEmptyString(nome)) {
    return { error: 'nome é obrigatório.' };
  }

  return {
    value: {
      nome: String(nome).trim(),
      email: isNonEmptyString(email) ? String(email).trim() : null,
      telefone: isNonEmptyString(telefone) ? String(telefone).trim() : null,
      ativo: true,
    },
  };
}

function createResponsaveisRouter(models) {
  const router = express.Router();
  const { Responsavel } = models;

  router.get('/', async (req, res) => {
    try {
      const limit = Math.min(Number(req.query.limit ?? 200) || 200, 500);
      const ativo = req.query.ativo;

      const where = {};
      if (ativo === 'true') where.ativo = true;
      if (ativo === 'false') where.ativo = false;

      const items = await Responsavel.findAll({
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
      const validated = validateCreateResponsavelBody(req.body);
      if (validated.error) return res.status(400).json({ error: validated.error });

      const created = await Responsavel.create(validated.value);
      return res.status(201).json({ item: created });
    } catch (error) {
      if (error instanceof ValidationError) {
        return res.status(400).json({ error: error.errors?.[0]?.message ?? 'Dados inválidos.' });
      }
      const message = error instanceof Error ? error.message : 'unknown error';
      return res.status(500).json({ error: message });
    }
  });

  return router;
}

module.exports = {
  createResponsaveisRouter,
};
