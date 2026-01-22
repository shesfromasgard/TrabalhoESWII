'use strict';

const { DataTypes } = require('sequelize');

function defineResponsavel(sequelize) {
  return sequelize.define(
    'Responsavel',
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
      tableName: 'responsaveis',
      timestamps: true,
      createdAt: 'criadoEm',
      updatedAt: 'atualizadoEm',
      freezeTableName: true,
      underscored: false,
    }
  );
}

module.exports = {
  defineResponsavel,
};
