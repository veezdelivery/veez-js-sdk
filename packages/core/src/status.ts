import { CanonicalBookingStatus, FailureReasonCode } from './types';

export const BOOKING_STATUSES = {
  PAYMENT_PENDING: 'PAYMENT_PENDING',
  SCHEDULED: 'SCHEDULED',
  NEW: 'NEW',
  ACCEPTED: 'ACCEPTED',
  ARRIVED: 'ARRIVED',
  PICKED_UP: 'PICKED_UP',
  STARTED: 'STARTED',
  REACHED: 'REACHED',
  COMPLETE: 'COMPLETE',
  RETURNING_TO_SENDER: 'RETURNING_TO_SENDER',
  RETURN_ORIGIN_UNAVAILABLE: 'RETURN_ORIGIN_UNAVAILABLE',
  RETURNED_TO_SENDER: 'RETURNED_TO_SENDER',
  RETURN_DISPUTED: 'RETURN_DISPUTED',
  FAILED_DELIVERY: 'FAILED_DELIVERY',
  RESCHEDULED: 'RESCHEDULED',
  CANCELLED: 'CANCELLED',
} as const satisfies Record<CanonicalBookingStatus, CanonicalBookingStatus>;

export const TERMINAL_BOOKING_STATUSES: readonly CanonicalBookingStatus[] = [
  'COMPLETE',
  'RETURNED_TO_SENDER',
  'CANCELLED',
];

export const IN_TRANSIT_BOOKING_STATUSES: readonly CanonicalBookingStatus[] = [
  'PICKED_UP',
  'STARTED',
  'REACHED',
  'RETURNING_TO_SENDER',
  'RETURN_ORIGIN_UNAVAILABLE',
];

export const FAILURE_REASON_CODES = {
  RECEIVER_ABSENT: 'RECEIVER_ABSENT',
  BAD_ADDRESS: 'BAD_ADDRESS',
  REJECTED_BY_RECEIVER: 'REJECTED_BY_RECEIVER',
  ACCESS_DENIED: 'ACCESS_DENIED',
  PACKAGE_DAMAGED: 'PACKAGE_DAMAGED',
  OTHER: 'OTHER',
} as const satisfies Record<FailureReasonCode, FailureReasonCode>;

const LEGACY_STATUS_MAP: Record<string, CanonicalBookingStatus> = {
  PENDING_PAYMENT: 'PAYMENT_PENDING',
  PICKEDUP: 'PICKED_UP',
  COMPLETED: 'COMPLETE',
  DELIVERED: 'COMPLETE',
  ENDED: 'COMPLETE',
};

/**
 * Normaliza estados legados (ej. PENDING_PAYMENT, PICKEDUP, COMPLETED, DELIVERED)
 * al contrato canónico de estados de VeezDelivery.
 */
export function normalizeBookingStatus(status: string): CanonicalBookingStatus | string {
  if (!status || typeof status !== 'string') return '';
  const upper = status.trim().toUpperCase();
  return LEGACY_STATUS_MAP[upper] || upper;
}

export function isTerminalBookingStatus(status: string): boolean {
  const normalized = normalizeBookingStatus(status);
  return TERMINAL_BOOKING_STATUSES.includes(normalized as CanonicalBookingStatus);
}

export function isInTransitBookingStatus(status: string): boolean {
  const normalized = normalizeBookingStatus(status);
  return IN_TRANSIT_BOOKING_STATUSES.includes(normalized as CanonicalBookingStatus);
}
