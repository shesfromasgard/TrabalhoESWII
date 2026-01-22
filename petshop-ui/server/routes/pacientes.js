'use strict';

const express = require('express');
const { ValidationError } = require('sequelize');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function parseDateOnly(value) {
  if (!value) return null;
  const s = String(value).trim();
  // Expect YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  return s;
}

function getTodayIsoDateLocal() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function normalizeEspecie(value) {
  if (!value) return null;
  const raw = String(value).trim().toUpperCase();
  if (raw === 'CACHORRO' || raw === 'GATO' || raw === 'PASSARINHO' || raw === 'OUTRO') return raw;

  // Accept some common free-text inputs
  const hay = String(value)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '');

  if (hay.includes('cachorro') || hay.includes('cao')) return 'CACHORRO';
  if (hay.includes('gato')) return 'GATO';
  if (hay.includes('passarinho') || hay.includes('passaro') || hay.includes('ave')) return 'PASSARINHO';
  return 'OUTRO';
}

function normalizeSexo(value) {
  if (!value) return 'NAO_INFORMADO';
  const s = String(value).trim().toUpperCase();
  if (s === 'M' || s === 'MACHO') return 'MACHO';
  if (s === 'F' || s === 'FEMEA') return 'FEMEA';
  if (s === 'NAO_INFORMADO') return 'NAO_INFORMADO';
  return null;
}

function validateCreatePacienteBody(body) {
  const { tutorId, nome, especie, raca, sexo, nascimento, observacoes } = body ?? {};

  const tutorIdNum = Number(tutorId);
  if (!Number.isFinite(tutorIdNum) || tutorIdNum <= 0) {
    return { error: 'tutorId é obrigatório.' };
  }

  if (!isNonEmptyString(nome)) {
    return { error: 'nome é obrigatório.' };
  }
  if (!isNonEmptyString(especie)) {
    return { error: 'especie é obrigatório.' };
  }

  const especieNorm = normalizeEspecie(especie);
  if (!especieNorm) {
    return { error: 'especie inválida.' };
  }

  const sexoNorm = normalizeSexo(sexo);
  if (!sexoNorm) {
    return { error: 'sexo inválido.' };
  }

  const nascimentoNorm = nascimento ? parseDateOnly(nascimento) : null;
  if (nascimento && !nascimentoNorm) {
    return { error: 'nascimento deve ser YYYY-MM-DD.' };
  }

  if (nascimentoNorm) {
    const todayIso = getTodayIsoDateLocal();
    if (nascimentoNorm > todayIso) {
      return { error: 'nascimento não pode ser no futuro.' };
    }
  }

  return {
    value: {
      tutorId: tutorIdNum,
      nome: nome.trim(),
      especie: especieNorm,
      raca: isNonEmptyString(raca) ? String(raca).trim() : null,
      sexo: sexoNorm,
      nascimento: nascimentoNorm,
      observacoes: isNonEmptyString(observacoes) ? String(observacoes).trim() : null,
      ativo: true,
    },
  };
}

function createPacientesRouter(models) {
  const router = express.Router();
  const { Paciente, Tutor } = models;

  router.get('/', async (req, res) => {
    try {
      const limit = Math.min(Number(req.query.limit ?? 200) || 200, 500);
      const tutorId = req.query.tutorId ? Number(req.query.tutorId) : null;
      const ativo = req.query.ativo;

      const where = {};
      if (Number.isFinite(tutorId) && tutorId) where.tutorId = tutorId;
      if (ativo === 'true') where.ativo = true;
      if (ativo === 'false') where.ativo = false;

      const includeTutor = req.query.includeTutor === 'true' || req.query.includeTutor === '1';

      const items = await Paciente.findAll({
        where,
        limit,
        order: [['id', 'DESC']],
        include: includeTutor ? [{ model: Tutor, as: 'tutor', required: true }] : [],
      });

      return res.json({ items });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error';
      return res.status(500).json({ error: message });
    }
  });

  router.post('/', async (req, res) => {
    try {
      const validated = validateCreatePacienteBody(req.body);
      if (validated.error) return res.status(400).json({ error: validated.error });

      // Validar FK tutor existente (mensagem mais amigável do que FK genérica)
      const tutor = await Tutor.findByPk(validated.value.tutorId);
      if (!tutor) {
        return res.status(400).json({ error: 'Tutor não encontrado.' });
      }

      const created = await Paciente.create(validated.value);

      return res.status(201).json({ item: created });
    } catch (error) {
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
  createPacientesRouter,
};
