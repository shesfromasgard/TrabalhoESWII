'use strict';

const { DataTypes } = require('sequelize');

function definePaciente(sequelize) {
  return sequelize.define(
    'Paciente',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      tutorId: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        field: 'tutor_id',
      },
      nome: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      especie: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
      raca: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      sexo: {
        type: DataTypes.ENUM('M', 'F'),
        allowNull: true,
      },
      nascimento: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      observacoes: {
        type: DataTypes.TEXT,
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
      tableName: 'pacientes',
      timestamps: true,
      createdAt: 'criadoEm',
      updatedAt: 'atualizadoEm',
      freezeTableName: true,
      underscored: false,
    }
  );
}

module.exports = {
  definePaciente,
};
