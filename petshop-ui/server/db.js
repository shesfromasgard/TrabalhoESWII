'use strict';

const { Sequelize } = require('sequelize');

function requireEnv(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === '') {
    if (fallback !== undefined) return fallback;
  }
  return value;
}

function createSequelize() {
  const host = requireEnv('DB_HOST', 'localhost');
  const port = Number(requireEnv('DB_PORT', '3306'));
  const database = requireEnv('DB_NAME', 'petshop');
  const username = requireEnv('DB_USER', 'root');
  const password = requireEnv('DB_PASSWORD', '');

  return new Sequelize(database, username, password, {
    host,
    port,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      idle: 10000,
    },
  });
}

async function checkDatabaseConnection(sequelize) {
  await sequelize.authenticate();
}

module.exports = {
  createSequelize,
  checkDatabaseConnection,
};
