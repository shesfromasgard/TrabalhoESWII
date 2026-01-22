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

export function countActiveFilters(value: AppointmentFiltersState) {
  let count = 0;
  if (value.serviceTypes.length > 0) count += 1;
  if (value.statuses.length > 0) count += 1;
  if (value.dateFrom.trim().length > 0 || value.dateTo.trim().length > 0) count += 1;
  return count;
}
