'use strict';

const { defineUsuario } = require('./Usuario');

function initModels(sequelize) {
  const Usuario = defineUsuario(sequelize);
  return { Usuario };
}

module.exports = {
  initModels,
};
