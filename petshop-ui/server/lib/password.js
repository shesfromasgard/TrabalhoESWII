'use strict';

const bcrypt = require('bcryptjs');

function getSaltRounds() {
  const raw = process.env.BCRYPT_SALT_ROUNDS;
  const rounds = raw ? Number(raw) : 10;
  if (!Number.isFinite(rounds) || rounds < 4 || rounds > 15) {
    return 10;
  }
  return rounds;
}

async function hashPassword(plainPassword) {
  if (typeof plainPassword !== 'string' || plainPassword.trim().length < 6) {
    throw new Error('Senha inválida');
  }
  return bcrypt.hash(plainPassword, getSaltRounds());
}

async function verifyPassword(plainPassword, passwordHash) {
  if (typeof plainPassword !== 'string' || typeof passwordHash !== 'string') {
    return false;
  }
  return bcrypt.compare(plainPassword, passwordHash);
}

module.exports = {
  hashPassword,
  verifyPassword,
};
