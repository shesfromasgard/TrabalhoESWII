'use strict';

const { defineUsuario } = require('./Usuario');
const { defineTutor } = require('./Tutor');
const { definePaciente } = require('./Paciente');
const { defineVeterinario } = require('./Veterinario');
const { defineResponsavel } = require('./Responsavel');
const { defineAgendamento } = require('./Agendamento');

function initModels(sequelize) {
  const Usuario = defineUsuario(sequelize);
  const Tutor = defineTutor(sequelize);
  const Paciente = definePaciente(sequelize);
  const Veterinario = defineVeterinario(sequelize);
  const Responsavel = defineResponsavel(sequelize);
  const Agendamento = defineAgendamento(sequelize);

  Tutor.hasMany(Paciente, { as: 'pacientes', foreignKey: 'tutorId' });
  Paciente.belongsTo(Tutor, { as: 'tutor', foreignKey: 'tutorId' });

  Paciente.hasMany(Agendamento, { as: 'agendamentos', foreignKey: 'pacienteId' });
  Agendamento.belongsTo(Paciente, { as: 'paciente', foreignKey: 'pacienteId' });

  Veterinario.hasMany(Agendamento, { as: 'agendamentos', foreignKey: 'veterinarioId' });
  Agendamento.belongsTo(Veterinario, { as: 'veterinario', foreignKey: 'veterinarioId' });

  Responsavel.hasMany(Agendamento, { as: 'agendamentos', foreignKey: 'responsavelId' });
  Agendamento.belongsTo(Responsavel, { as: 'responsavel', foreignKey: 'responsavelId' });

  Usuario.hasMany(Agendamento, { as: 'agendamentosCriados', foreignKey: 'criadoPorUsuarioId' });
  Agendamento.belongsTo(Usuario, { as: 'criadoPorUsuario', foreignKey: 'criadoPorUsuarioId' });

  return { Usuario, Tutor, Paciente, Veterinario, Responsavel, Agendamento };
}

module.exports = {
  initModels,
};
