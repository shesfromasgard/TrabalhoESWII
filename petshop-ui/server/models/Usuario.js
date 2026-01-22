'use strict';

const { DataTypes } = require('sequelize');

function defineUsuario(sequelize) {
  return sequelize.define(
    'Usuario',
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
        allowNull: false,
      },
      senhaHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'senha_hash',
      },
      perfil: {
        type: DataTypes.ENUM('RECEPCAO', 'ADMIN'),
        allowNull: false,
        defaultValue: 'RECEPCAO',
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
      tableName: 'usuarios',
      timestamps: true,
      createdAt: 'criadoEm',
      updatedAt: 'atualizadoEm',
      freezeTableName: true,
      underscored: false,
      indexes: [{ unique: true, fields: ['email'] }],
    }
  );
}

module.exports = {
  defineUsuario,
};
