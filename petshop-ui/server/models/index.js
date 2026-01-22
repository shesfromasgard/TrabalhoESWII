'use strict';

const { defineUsuario } = require('./Usuario');
const { defineTutor } = require('./Tutor');
const { definePaciente } = require('./Paciente');
const { defineVeterinario } = require('./Veterinario');
const { defineAgendamento } = require('./Agendamento');

function initModels(sequelize) {
  const Usuario = defineUsuario(sequelize);
  const Tutor = defineTutor(sequelize);
  const Paciente = definePaciente(sequelize);
  const Veterinario = defineVeterinario(sequelize);
  const Agendamento = defineAgendamento(sequelize);

  Tutor.hasMany(Paciente, { as: 'pacientes', foreignKey: 'tutorId' });
  Paciente.belongsTo(Tutor, { as: 'tutor', foreignKey: 'tutorId' });

  Paciente.hasMany(Agendamento, { as: 'agendamentos', foreignKey: 'pacienteId' });
  Agendamento.belongsTo(Paciente, { as: 'paciente', foreignKey: 'pacienteId' });

  Veterinario.hasMany(Agendamento, { as: 'agendamentos', foreignKey: 'veterinarioId' });
  Agendamento.belongsTo(Veterinario, { as: 'veterinario', foreignKey: 'veterinarioId' });

  Usuario.hasMany(Agendamento, { as: 'agendamentosCriados', foreignKey: 'criadoPorUsuarioId' });
  Agendamento.belongsTo(Usuario, { as: 'criadoPorUsuario', foreignKey: 'criadoPorUsuarioId' });

  return { Usuario, Tutor, Paciente, Veterinario, Agendamento };
}

module.exports = {
  initModels,
};
