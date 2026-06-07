export type RequestStatusKey =
  | 'AWAITING_PAYMENT'
  | 'PENDING'
  | 'TIME_PROPOSED'
  | 'ACCEPTED'
  | 'REFUSED'
  | 'CANCELLED'
  | 'COMPLETED';

export const requestStatusLabel: Record<RequestStatusKey, string> = {
  AWAITING_PAYMENT: 'Aguardando pagamento',
  PENDING: 'Pendente',
  TIME_PROPOSED: 'Horário sugerido',
  ACCEPTED: 'Aceito',
  REFUSED: 'Recusado',
  CANCELLED: 'Cancelado',
  COMPLETED: 'Concluído',
};

export const requestStatusBadgeClass: Record<RequestStatusKey, string> = {
  AWAITING_PAYMENT: 'bg-orange-100 text-orange-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  TIME_PROPOSED: 'bg-purple-100 text-purple-800',
  ACCEPTED: 'bg-[var(--color-secondary)]/15 text-[var(--color-secondary)]',
  REFUSED: 'bg-red-100 text-red-600 line-through',
  CANCELLED: 'bg-gray-100 text-gray-600',
  COMPLETED: 'bg-[var(--color-tertiary)]/20 text-[var(--color-tertiary)]',
};

export const requestStatusDayChipClass: Record<RequestStatusKey, string> = {
  AWAITING_PAYMENT: 'bg-orange-100 text-orange-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  TIME_PROPOSED: 'bg-purple-100 text-purple-800',
  ACCEPTED: 'bg-[var(--color-secondary)]/20 text-[var(--color-secondary)]',
  REFUSED: 'bg-red-100 text-red-600',
  CANCELLED: 'bg-gray-100 text-gray-600',
  COMPLETED: 'bg-[var(--color-tertiary)]/20 text-[var(--color-tertiary)]',
};

export const requestStatusLegendClass: Record<RequestStatusKey, string> = {
  AWAITING_PAYMENT: 'bg-orange-100 text-orange-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  TIME_PROPOSED: 'bg-purple-100 text-purple-800',
  ACCEPTED: 'bg-[var(--color-secondary)]/15 text-[var(--color-secondary)]',
  REFUSED: 'bg-red-100 text-red-600',
  CANCELLED: 'bg-gray-100 text-gray-600',
  COMPLETED: 'bg-[var(--color-tertiary)]/20 text-[var(--color-tertiary)]',
};

export function statusLabel(status: string): string {
  return requestStatusLabel[status as RequestStatusKey] ?? status;
}

export function statusBadgeClass(status: string): string {
  return (
    requestStatusBadgeClass[status as RequestStatusKey] ??
    'bg-gray-100 text-gray-600'
  );
}

export function statusDayChipClass(status: string): string {
  return (
    requestStatusDayChipClass[status as RequestStatusKey] ??
    'bg-gray-100 text-gray-600'
  );
}
