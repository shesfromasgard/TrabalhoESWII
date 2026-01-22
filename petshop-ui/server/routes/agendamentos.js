'use strict';

const express = require('express');
const { Op } = require('sequelize');

function parseIsoDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function validateCreateAgendamentoBody(body) {
  const {
    pacienteId,
    veterinarioId,
    criadoPorUsuarioId,
    tipoAtendimento,
    inicio,
    fim,
    observacoes,
    situacao,
  } = body ?? {};

  if (!pacienteId) return { error: 'pacienteId é obrigatório.' };
  if (!criadoPorUsuarioId) return { error: 'criadoPorUsuarioId é obrigatório.' };
  if (!tipoAtendimento) return { error: 'tipoAtendimento é obrigatório.' };
  if (!inicio) return { error: 'inicio é obrigatório.' };

  const inicioDate = parseIsoDateTime(inicio);
  if (!inicioDate) return { error: 'inicio inválido.' };

  const fimDate = fim ? parseIsoDateTime(fim) : null;
  if (fim && !fimDate) return { error: 'fim inválido.' };
  if (fimDate && fimDate.getTime() <= inicioDate.getTime()) {
    return { error: 'fim deve ser depois de inicio.' };
  }

  return {
    value: {
      pacienteId,
      veterinarioId: veterinarioId ?? null,
      criadoPorUsuarioId,
      tipoAtendimento,
      situacao: situacao ?? 'AGENDADO',
      inicio: inicioDate,
      fim: fimDate,
      observacoes: observacoes ?? null,
    },
  };
}

function createAgendamentosRouter(models) {
  const router = express.Router();
  const { Agendamento, Paciente, Tutor, Veterinario, Usuario } = models;

  router.get('/', async (req, res) => {
    try {
      const limit = Math.min(Number(req.query.limit ?? 50) || 50, 200);
      const situacao = req.query.situacao;
      const tipoAtendimento = req.query.tipoAtendimento;
      const inicioGte = parseIsoDateTime(req.query.inicioGte);
      const inicioLte = parseIsoDateTime(req.query.inicioLte);

      const where = {};
      if (situacao) where.situacao = situacao;
      if (tipoAtendimento) where.tipoAtendimento = tipoAtendimento;
      if (inicioGte || inicioLte) {
        where.inicio = {};
        if (inicioGte) where.inicio[Op.gte] = inicioGte;
        if (inicioLte) where.inicio[Op.lte] = inicioLte;
      }

      const items = await Agendamento.findAll({
        where,
        limit,
        order: [['inicio', 'DESC'], ['id', 'DESC']],
        include: [
          {
            model: Paciente,
            as: 'paciente',
            required: true,
            include: [{ model: Tutor, as: 'tutor', required: true }],
          },
          { model: Veterinario, as: 'veterinario', required: false },
          { model: Usuario, as: 'criadoPorUsuario', required: true },
        ],
      });

      return res.json({ items });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      return res.status(500).json({ error: 'Erro ao listar agendamentos.' });
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ error: 'id inválido.' });
      }

      const item = await Agendamento.findByPk(id, {
        include: [
          {
            model: Paciente,
            as: 'paciente',
            required: true,
            include: [{ model: Tutor, as: 'tutor', required: true }],
          },
          { model: Veterinario, as: 'veterinario', required: false },
          { model: Usuario, as: 'criadoPorUsuario', required: true },
        ],
      });

      if (!item) return res.status(404).json({ error: 'Agendamento não encontrado.' });
      return res.json({ item });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      return res.status(500).json({ error: 'Erro ao buscar agendamento.' });
    }
  });

  router.post('/', async (req, res) => {
    try {
      const validated = validateCreateAgendamentoBody(req.body);
      if (validated.error) return res.status(400).json({ error: validated.error });

      const created = await Agendamento.create(validated.value);

      return res.status(201).json({ item: created });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      if (err && err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({ error: 'Relacionamento inválido (FK).' });
      }
      if (err && err.name === 'SequelizeValidationError') {
        return res.status(400).json({ error: err.errors?.[0]?.message ?? 'Dados inválidos.' });
      }
      return res.status(500).json({ error: 'Erro ao criar agendamento.' });
    }
  });

  return router;
}

module.exports = {
  createAgendamentosRouter,
};
