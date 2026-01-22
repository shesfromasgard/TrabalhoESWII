'use strict';

const express = require('express');

function createUsuariosRouter(models) {
  const router = express.Router();
  const { Usuario } = models;

  router.get('/', async (req, res) => {
    try {
      const limit = Math.min(Number(req.query.limit ?? 100) || 100, 500);
      const ativo = req.query.ativo;

      const where = {};
      if (ativo === 'true') where.ativo = true;
      if (ativo === 'false') where.ativo = false;

      const items = await Usuario.findAll({
        where,
        limit,
        order: [['id', 'ASC']],
        attributes: ['id', 'nome', 'email', 'perfil', 'ativo', 'criadoEm', 'atualizadoEm'],
      });

      return res.json({ items });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error';
      return res.status(500).json({ error: message });
    }
  });

  return router;
}

module.exports = {
  createUsuariosRouter,
};
