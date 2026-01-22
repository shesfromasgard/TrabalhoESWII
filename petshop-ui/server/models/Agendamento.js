'use strict';

const { DataTypes } = require('sequelize');

const TIPO_ATENDIMENTO_VALUES = ['VETERINARIO', 'BANHO', 'TOSA'];
const SITUACAO_VALUES = ['AGENDADO', 'EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO'];

function defineAgendamento(sequelize) {
  return sequelize.define(
    'Agendamento',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      pacienteId: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        field: 'paciente_id',
      },
      veterinarioId: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
        field: 'veterinario_id',
      },
      responsavelId: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
        field: 'responsavel_id',
      },
      criadoPorUsuarioId: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        field: 'criado_por_usuario_id',
      },
      tipoAtendimento: {
        type: DataTypes.ENUM(...TIPO_ATENDIMENTO_VALUES),
        allowNull: false,
        field: 'tipo_atendimento',
      },
      situacao: {
        type: DataTypes.ENUM(...SITUACAO_VALUES),
        allowNull: false,
        defaultValue: 'AGENDADO',
      },
      inicio: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      fim: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      observacoes: {
        type: DataTypes.TEXT,
        allowNull: true,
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
      tableName: 'agendamentos',
      timestamps: true,
      createdAt: 'criadoEm',
      updatedAt: 'atualizadoEm',
      freezeTableName: true,
      underscored: false,
    }
  );
}

module.exports = {
  defineAgendamento,
  TIPO_ATENDIMENTO_VALUES,
  SITUACAO_VALUES,
};
