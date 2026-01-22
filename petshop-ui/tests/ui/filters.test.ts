import { describe, expect, test } from 'vitest';

import {
  applyAppointmentFilters,
  countActiveFilters,
  defaultAppointmentFilters,
  formatIsoToDateBR,
  parseDateBRToIso,
} from '@/features/reception/filters';

const baseAppointments = [
  {
    id: '1',
    kind: 'VET',
    status: 'SCHEDULED',
    startsAtISO: '2026-01-20T10:00:00.000Z',
    patient: { id: 'p1', name: 'Rex', species: 'CACHORRO', ownerName: 'Ana' },
    professionalName: 'Dra. Vet',
  },
  {
    id: '2',
    kind: 'GROOMING',
    status: 'DONE',
    startsAtISO: '2026-01-22T12:00:00.000Z',
    patient: { id: 'p2', name: 'Mimi', species: 'GATO', ownerName: 'Bruno' },
    professionalName: 'Tosador',
  },
] as const;

describe('reception/filters', () => {
  test('parseDateBRToIso converte dd/mm/aaaa', () => {
    expect(parseDateBRToIso('22/01/2026')).toBe('2026-01-22');
    expect(parseDateBRToIso(' 01/12/2025 ')).toBe('2025-12-01');
  });

  test('parseDateBRToIso rejeita datas inválidas', () => {
    expect(parseDateBRToIso('32/01/2026')).toBeNull();
    expect(parseDateBRToIso('aa/bb/cccc')).toBeNull();
  });

  test('formatIsoToDateBR converte yyyy-mm-dd', () => {
    expect(formatIsoToDateBR('2026-01-22')).toBe('22/01/2026');
    expect(formatIsoToDateBR('x')).toBe('');
  });

  test('countActiveFilters conta blocos de filtro ativos', () => {
    expect(countActiveFilters(defaultAppointmentFilters)).toBe(0);
    expect(
      countActiveFilters({
        ...defaultAppointmentFilters,
        serviceTypes: ['VET'],
      })
    ).toBe(1);
    expect(
      countActiveFilters({
        ...defaultAppointmentFilters,
        statuses: ['DONE'],
        dateFrom: '22/01/2026',
      })
    ).toBe(2);
  });

  test('applyAppointmentFilters filtra por tipo', () => {
    const filtered = applyAppointmentFilters(baseAppointments as any, {
      ...defaultAppointmentFilters,
      serviceTypes: ['VET'],
      statuses: [],
      dateFrom: '',
      dateTo: '',
    });
    expect(filtered.map((a) => a.id)).toEqual(['1']);
  });

  test('applyAppointmentFilters filtra por status', () => {
    const filtered = applyAppointmentFilters(baseAppointments as any, {
      ...defaultAppointmentFilters,
      statuses: ['DONE'],
    });
    expect(filtered.map((a) => a.id)).toEqual(['2']);
  });

  test('applyAppointmentFilters filtra por intervalo de datas (dia)', () => {
    const filtered = applyAppointmentFilters(baseAppointments as any, {
      ...defaultAppointmentFilters,
      dateFrom: '22/01/2026',
      dateTo: '22/01/2026',
    });
    expect(filtered.map((a) => a.id)).toEqual(['2']);
  });
});
