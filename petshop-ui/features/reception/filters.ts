import type { Appointment } from '@/features/reception/types';

export type ServiceType = 'BANHO' | 'TOSA' | 'VET';
export type ServiceStatus = 'SCHEDULED' | 'DONE' | 'CANCELLED';

export type AppointmentFiltersState = {
  serviceTypes: ServiceType[];
  statuses: ServiceStatus[];
  dateFrom: string; // dd/mm/aaaa (UI)
  dateTo: string; // dd/mm/aaaa (UI)
};

export const defaultAppointmentFilters: AppointmentFiltersState = {
  serviceTypes: [],
  statuses: [],
  dateFrom: '',
  dateTo: '',
};

export function parseDateBRToIso(dateBR: string) {
  const m = /^\s*(\d{2})\/(\d{2})\/(\d{4})\s*$/.exec(dateBR);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const d = new Date(year, month - 1, day);
  if (Number.isNaN(d.getTime())) return null;
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function formatIsoToDateBR(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return '';
  return `${m[3]}/${m[2]}/${m[1]}`;
}

function isoDayFromDate(d: Date) {
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function inIsoDayRange(isoDay: string, fromIso?: string | null, toIso?: string | null) {
  if (fromIso && isoDay < fromIso) return false;
  if (toIso && isoDay > toIso) return false;
  return true;
}

export function applyAppointmentFilters(items: Appointment[], filters: AppointmentFiltersState) {
  const fromIso = filters.dateFrom.trim() ? parseDateBRToIso(filters.dateFrom) : null;
  const toIso = filters.dateTo.trim() ? parseDateBRToIso(filters.dateTo) : null;

  return items.filter((a) => {
    if (filters.statuses.length > 0 && !filters.statuses.includes(a.status)) return false;

    if (filters.serviceTypes.length > 0) {
      const wantsVet = filters.serviceTypes.includes('VET');
      const wantsGrooming = filters.serviceTypes.includes('BANHO') || filters.serviceTypes.includes('TOSA');
      const ok = (wantsVet && a.kind === 'VET') || (wantsGrooming && a.kind === 'GROOMING');
      if (!ok) return false;
    }

    if (fromIso || toIso) {
      const day = isoDayFromDate(new Date(a.startsAtISO));
      if (!inIsoDayRange(day, fromIso, toIso)) return false;
    }

    return true;
  });
}

export function countActiveFilters(value: AppointmentFiltersState) {
  let count = 0;
  if (value.serviceTypes.length > 0) count += 1;
  if (value.statuses.length > 0) count += 1;
  if (value.dateFrom.trim().length > 0 || value.dateTo.trim().length > 0) count += 1;
  return count;
}
