'use strict';

const { DataTypes } = require('sequelize');

function defineTutor(sequelize) {
  return sequelize.define(
    'Tutor',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      nome: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(180),
        allowNull: true,
      },
      telefone: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      documento: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      endereco: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      ativo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      criadoEm: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'criado_em',
      },
      atualizadoEm: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'atualizado_em',
      },
    },
    {
      tableName: 'tutores',
      timestamps: true,
      createdAt: 'criadoEm',
      updatedAt: 'atualizadoEm',
      freezeTableName: true,
      underscored: false,
    }
  );
}

module.exports = {
  defineTutor,
};
