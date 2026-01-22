'use strict';

const express = require('express');
const { Op } = require('sequelize');

function parseIsoDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function isWeekdayLocal(date) {
  // 0=Sunday, 6=Saturday
  const dow = date.getDay();
  return dow >= 1 && dow <= 5;
}

function isOnTheHourLocal(date) {
  return date.getMinutes() === 0 && date.getSeconds() === 0 && date.getMilliseconds() === 0;
}

function isWithinBusinessHoursLocal(date) {
  // Aberto seg-sex 07:00-19:00, último início 18:00
  const hour = date.getHours();
  return hour >= 7 && hour <= 18;
}

function addHours(date, hours) {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

function toSlotRange(inicioDate) {
  const start = new Date(inicioDate);
  const end = addHours(start, 1);
  return { start, end };
}

function normalizeTipoAtendimento(value) {
  const tipo = String(value ?? '');
  if (tipo === 'VETERINARIO' || tipo === 'BANHO' || tipo === 'TOSA') return tipo;
  return null;
}

function validateBusinessHours(inicioDate) {
  if (!isWeekdayLocal(inicioDate)) {
    return 'O estabelecimento funciona apenas de segunda a sexta.';
  }
  if (!isOnTheHourLocal(inicioDate)) {
    return 'Horário inválido: selecione um horário cheio (ex.: 07:00, 08:00, ...).';
  }
  if (!isWithinBusinessHoursLocal(inicioDate)) {
    return 'Horário fora do funcionamento: 07:00 até 18:00 (último início).';
  }
  return null;
}

function validateProfessionalForTipo(tipo, veterinarioId, responsavelId) {
  if (tipo === 'VETERINARIO') {
    if (!veterinarioId) return 'veterinarioId é obrigatório para atendimento veterinário.';
    if (responsavelId) return 'responsavelId não deve ser enviado para atendimento veterinário.';
    return null;
  }

  // BANHO / TOSA
  if (!responsavelId) return 'responsavelId é obrigatório para banho/tosa.';
  if (veterinarioId) return 'veterinarioId não deve ser enviado para banho/tosa.';
  return null;
}

function parseRequiredPositiveId(value, fieldLabel) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return { error: `${fieldLabel} é obrigatório.` };
  return { value: num };
}

function parseOptionalPositiveId(value, fieldLabel) {
  if (value === undefined || value === null || value === '') return { value: null };
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return { error: `${fieldLabel} inválido.` };
  return { value: num };
}

async function ensureNoProfessionalConflict({
  Agendamento,
  veterinarioId,
  responsavelId,
  inicio,
}) {
  const { start: slotStart, end: slotEnd } = toSlotRange(inicio);

  if (veterinarioId) {
    const conflict = await hasConflictForProfessional({
      Agendamento,
      veterinarioId,
      responsavelId: null,
      slotStart,
      slotEnd,
    });
    if (conflict) return 'Este veterinário já possui um agendamento nesse horário.';
  }

  if (responsavelId) {
    const conflict = await hasConflictForProfessional({
      Agendamento,
      veterinarioId: null,
      responsavelId,
      slotStart,
      slotEnd,
    });
    if (conflict) return 'Este responsável já possui um agendamento nesse horário.';
  }

  return null;
}

async function hasConflictForProfessional({
  Agendamento,
  veterinarioId,
  responsavelId,
  slotStart,
  slotEnd,
}) {
  // Conflicto: qualquer agendamento do mesmo profissional que sobreponha a janela [slotStart, slotEnd)
  // - Se fim estiver NULL (dados antigos), consideramos conflito se inicio cair dentro do slot.
  // - Se fim estiver preenchido, usamos overlap real.
  const professionalWhere = {};
  if (veterinarioId) professionalWhere.veterinarioId = veterinarioId;
  if (responsavelId) professionalWhere.responsavelId = responsavelId;

  const conflict = await Agendamento.findOne({
    where: {
      ...professionalWhere,
      [Op.or]: [
        {
          fim: { [Op.is]: null },
          inicio: { [Op.gte]: slotStart, [Op.lt]: slotEnd },
        },
        {
          [Op.and]: [
            { fim: { [Op.not]: null } },
            { inicio: { [Op.lt]: slotEnd } },
            { fim: { [Op.gt]: slotStart } },
          ],
        },
      ],
    },
    order: [['inicio', 'ASC'], ['id', 'ASC']],
  });

  return Boolean(conflict);
}

function validateCreateAgendamentoBody(body) {
  const {
    pacienteId,
    veterinarioId,
    responsavelId,
    criadoPorUsuarioId,
    tipoAtendimento,
    inicio,
    observacoes,
    situacao,
  } = body ?? {};

  const pacienteParsed = parseRequiredPositiveId(pacienteId, 'pacienteId');
  if (pacienteParsed.error) return { error: pacienteParsed.error };

  const criadoParsed = parseRequiredPositiveId(criadoPorUsuarioId, 'criadoPorUsuarioId');
  if (criadoParsed.error) return { error: criadoParsed.error };

  const vetParsed = parseOptionalPositiveId(veterinarioId, 'veterinarioId');
  if (vetParsed.error) return { error: vetParsed.error };

  const respParsed = parseOptionalPositiveId(responsavelId, 'responsavelId');
  if (respParsed.error) return { error: respParsed.error };

  if (!tipoAtendimento) return { error: 'tipoAtendimento é obrigatório.' };
  if (!inicio) return { error: 'inicio é obrigatório.' };

  const inicioDate = parseIsoDateTime(inicio);
  if (!inicioDate) return { error: 'inicio inválido.' };

  if (inicioDate.getTime() < Date.now()) {
    return { error: 'Não é permitido agendar em data/horário passado.' };
  }

  const businessError = validateBusinessHours(inicioDate);
  if (businessError) return { error: businessError };

  const tipo = normalizeTipoAtendimento(tipoAtendimento);
  if (!tipo) return { error: 'tipoAtendimento inválido.' };

  const professionalError = validateProfessionalForTipo(tipo, vetParsed.value, respParsed.value);
  if (professionalError) return { error: professionalError };

  const fimDate = addHours(inicioDate, 1);

  return {
    value: {
      pacienteId: pacienteParsed.value,
      veterinarioId: vetParsed.value,
      responsavelId: respParsed.value,
      criadoPorUsuarioId: criadoParsed.value,
      tipoAtendimento: tipo,
      situacao: situacao ?? 'AGENDADO',
      inicio: inicioDate,
      fim: fimDate,
      observacoes: observacoes ?? null,
    },
  };
}

function createAgendamentosRouter(models) {
  const router = express.Router();
  const { Agendamento, Paciente, Tutor, Veterinario, Responsavel, Usuario } = models;

  router.get('/', async (req, res) => {
    try {
      const limit = Math.min(Number(req.query.limit ?? 50) || 50, 200);
      const situacao = req.query.situacao;
      const tipoAtendimento = req.query.tipoAtendimento;
      const inicioGte = parseIsoDateTime(req.query.inicioGte);
      const inicioLte = parseIsoDateTime(req.query.inicioLte);
      const veterinarioId = req.query.veterinarioId ? Number(req.query.veterinarioId) : null;
      const responsavelId = req.query.responsavelId ? Number(req.query.responsavelId) : null;

      const where = {};
      if (situacao) where.situacao = situacao;
      if (tipoAtendimento) where.tipoAtendimento = tipoAtendimento;
      if (Number.isFinite(veterinarioId) && veterinarioId) where.veterinarioId = veterinarioId;
      if (Number.isFinite(responsavelId) && responsavelId) where.responsavelId = responsavelId;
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
          { model: Responsavel, as: 'responsavel', required: false },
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
          { model: Responsavel, as: 'responsavel', required: false },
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

      const conflictError = await ensureNoProfessionalConflict({
        Agendamento,
        veterinarioId: validated.value.veterinarioId,
        responsavelId: validated.value.responsavelId,
        inicio: validated.value.inicio,
      });
      if (conflictError) return res.status(400).json({ error: conflictError });

      const created = await Agendamento.create(validated.value);

      return res.status(201).json({ item: created });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      if (err && err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({ error: 'Este profissional já possui um agendamento nesse horário.' });
      }
      if (err && err.name === 'SequelizeDatabaseError' && (err.parent?.errno === 1062 || err.original?.errno === 1062)) {
        return res.status(400).json({ error: 'Este profissional já possui um agendamento nesse horário.' });
      }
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
