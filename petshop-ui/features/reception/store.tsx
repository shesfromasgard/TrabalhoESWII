import React, { createContext, useContext, useMemo, useState } from 'react';

import type { Appointment } from '@/features/reception/types';
import { appointmentsMock } from '@/features/reception/mockData';

type ReceptionContextValue = {
  appointments: Appointment[];
  setAppointments: (items: Appointment[]) => void;
  cancelAppointment: (id: string) => void;
};

const ReceptionContext = createContext<ReceptionContextValue | null>(null);

export function ReceptionProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [appointments, setAppointments] = useState<Appointment[]>(() => appointmentsMock);

  const cancelAppointment = (id: string) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'CANCELLED' } : a)));
  };

  const value = useMemo(() => ({ appointments, setAppointments, cancelAppointment }), [appointments]);

  return <ReceptionContext.Provider value={value}>{children}</ReceptionContext.Provider>;
}

export function useReception() {
  const ctx = useContext(ReceptionContext);
  if (!ctx) throw new Error('useReception must be used within a ReceptionProvider');
  return ctx;
}
