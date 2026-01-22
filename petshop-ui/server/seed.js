'use strict';

const { hashPassword } = require('./lib/password');

async function ensureDefaultUsuario(models) {
  const { Usuario } = models;

  const existing = await Usuario.findOne({ where: { ativo: true }, order: [['id', 'ASC']] });
  if (existing) return existing;

  const defaultEmail = process.env.SEED_DEFAULT_USER_EMAIL || 'recepcao@petshop.local';
  const defaultPassword = process.env.SEED_DEFAULT_USER_PASSWORD || '123456';

  const senhaHash = await hashPassword(defaultPassword);
  const created = await Usuario.create({
    nome: 'Recepção',
    email: defaultEmail,
    senhaHash,
    perfil: 'RECEPCAO',
    ativo: true,
  });

  return created;
}

module.exports = {
  ensureDefaultUsuario,
};
