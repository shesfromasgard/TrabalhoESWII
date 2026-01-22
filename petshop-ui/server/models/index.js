'use strict';

const { defineAgendamento } = require('./Agendamento');
const { definePaciente } = require('./Paciente');
const { defineResponsavel } = require('./Responsavel');
const { defineTutor } = require('./Tutor');
const { defineUsuario } = require('./Usuario');
const { defineVeterinario } = require('./Veterinario');

function initModels(sequelize) {
  const Tutor = defineTutor(sequelize);
  const Paciente = definePaciente(sequelize);
  const Veterinario = defineVeterinario(sequelize);
  const Responsavel = defineResponsavel(sequelize);
  const Usuario = defineUsuario(sequelize);
  const Agendamento = defineAgendamento(sequelize);

  // Associations (aliases must match the API routes' includes)
  Paciente.belongsTo(Tutor, { foreignKey: 'tutorId', as: 'tutor' });
  Tutor.hasMany(Paciente, { foreignKey: 'tutorId', as: 'pacientes' });

  Agendamento.belongsTo(Paciente, { foreignKey: 'pacienteId', as: 'paciente' });
  Paciente.hasMany(Agendamento, { foreignKey: 'pacienteId', as: 'agendamentos' });

  Agendamento.belongsTo(Veterinario, { foreignKey: 'veterinarioId', as: 'veterinario' });
  Veterinario.hasMany(Agendamento, { foreignKey: 'veterinarioId', as: 'agendamentos' });

  Agendamento.belongsTo(Responsavel, { foreignKey: 'responsavelId', as: 'responsavel' });
  Responsavel.hasMany(Agendamento, { foreignKey: 'responsavelId', as: 'agendamentos' });

  Agendamento.belongsTo(Usuario, { foreignKey: 'criadoPorUsuarioId', as: 'criadoPorUsuario' });
  Usuario.hasMany(Agendamento, { foreignKey: 'criadoPorUsuarioId', as: 'agendamentosCriados' });

  return {
    Agendamento,
    Paciente,
    Responsavel,
    Tutor,
    Usuario,
    Veterinario,
  };
}

module.exports = {
  initModels,
};
