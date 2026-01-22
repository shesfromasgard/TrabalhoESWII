import type { Appointment, Patient } from './types';

export const patientsMock: Patient[] = [
  {
    id: 'p-001',
    name: 'Luna',
    species: 'CACHORRO',
    breed: 'Shih Tzu',
    ownerName: 'Carla Souza',
    phone: '(11) 99999-1111',
  },
  {
    id: 'p-002',
    name: 'Thor',
    species: 'CACHORRO',
    breed: 'Golden Retriever',
    ownerName: 'Rafael Lima',
    phone: '(11) 98888-2222',
  },
  {
    id: 'p-003',
    name: 'Mia',
    species: 'GATO',
    breed: 'SRD',
    ownerName: 'Bruna Oliveira',
    phone: '(11) 97777-3333',
  },
  {
    id: 'p-004',
    name: 'Simba',
    species: 'GATO',
    breed: 'Maine Coon',
    ownerName: 'Felipe Santos',
    phone: '(11) 96666-4444',
  },
];

export const appointmentsMock: Appointment[] = [
  {
    id: 'a-101',
    kind: 'VET',
    status: 'SCHEDULED',
    startsAtISO: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    patient: patientsMock[0],
    professionalName: 'Dra. Ana Ribeiro',
    notes: 'Consulta de rotina + vacina.',
  },
  {
    id: 'a-102',
    kind: 'GROOMING',
    status: 'SCHEDULED',
    startsAtISO: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    patient: patientsMock[1],
    professionalName: 'João (Tosa)',
    notes: 'Banho + tosa higiênica.',
  },
  {
    id: 'a-103',
    kind: 'VET',
    status: 'IN_PROGRESS',
    startsAtISO: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    patient: patientsMock[2],
    professionalName: 'Dr. Marcos Almeida',
    notes: 'Retorno – alergia.',
  },
  {
    id: 'a-104',
    kind: 'GROOMING',
    status: 'SCHEDULED',
    startsAtISO: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    patient: patientsMock[3],
    professionalName: 'Paula (Banho)',
  },
];
