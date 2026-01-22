export type AppointmentKind = 'VET' | 'GROOMING';
export type AppointmentStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

export type Species = 'CACHORRO' | 'GATO' | 'OUTRO';

export type Patient = {
  id: string;
  name: string;
  species: Species;
  breed?: string;
  ownerName: string;
  phone?: string;
};

export type Appointment = {
  id: string;
  kind: AppointmentKind;
  status: AppointmentStatus;
  startsAtISO: string; // ISO string
  patient: Patient;
  professionalName: string; // veterinário(a) ou tosador(a)
  notes?: string;
};
