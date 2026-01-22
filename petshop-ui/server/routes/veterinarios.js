'use strict';

const express = require('express');
const { ValidationError } = require('sequelize');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function createVeterinariosRouter(models) {
  const router = express.Router();
  const { Veterinario } = models;

  router.get('/', async (req, res) => {
    try {
      const limit = Math.min(Number(req.query.limit ?? 200) || 200, 500);
      const ativo = req.query.ativo;

      const where = {};
      if (ativo === 'true') where.ativo = true;
      if (ativo === 'false') where.ativo = false;

      const items = await Veterinario.findAll({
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
      const { nome, crmv, email, telefone } = req.body ?? {};

      if (!isNonEmptyString(nome)) {
        return res.status(400).json({ error: 'nome é obrigatório.' });
      }

      const created = await Veterinario.create({
        nome: nome.trim(),
        crmv: isNonEmptyString(crmv) ? String(crmv).trim().toUpperCase() : null,
        email: isNonEmptyString(email) ? String(email).trim().toLowerCase() : null,
        telefone: isNonEmptyString(telefone) ? String(telefone).trim() : null,
        ativo: true,
      });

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
  createVeterinariosRouter,
};
