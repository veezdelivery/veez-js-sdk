"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FAILURE_REASON_CODES = exports.IN_TRANSIT_BOOKING_STATUSES = exports.TERMINAL_BOOKING_STATUSES = exports.BOOKING_STATUSES = void 0;
exports.normalizeBookingStatus = normalizeBookingStatus;
exports.isTerminalBookingStatus = isTerminalBookingStatus;
exports.isInTransitBookingStatus = isInTransitBookingStatus;
exports.BOOKING_STATUSES = {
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
};
exports.TERMINAL_BOOKING_STATUSES = [
    'COMPLETE',
    'RETURNED_TO_SENDER',
    'CANCELLED',
];
exports.IN_TRANSIT_BOOKING_STATUSES = [
    'PICKED_UP',
    'STARTED',
    'REACHED',
    'RETURNING_TO_SENDER',
    'RETURN_ORIGIN_UNAVAILABLE',
];
exports.FAILURE_REASON_CODES = {
    RECEIVER_ABSENT: 'RECEIVER_ABSENT',
    BAD_ADDRESS: 'BAD_ADDRESS',
    REJECTED_BY_RECEIVER: 'REJECTED_BY_RECEIVER',
    ACCESS_DENIED: 'ACCESS_DENIED',
    PACKAGE_DAMAGED: 'PACKAGE_DAMAGED',
    OTHER: 'OTHER',
};
const LEGACY_STATUS_MAP = {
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
function normalizeBookingStatus(status) {
    if (!status || typeof status !== 'string')
        return '';
    const upper = status.trim().toUpperCase();
    return LEGACY_STATUS_MAP[upper] || upper;
}
function isTerminalBookingStatus(status) {
    const normalized = normalizeBookingStatus(status);
    return exports.TERMINAL_BOOKING_STATUSES.includes(normalized);
}
function isInTransitBookingStatus(status) {
    const normalized = normalizeBookingStatus(status);
    return exports.IN_TRANSIT_BOOKING_STATUSES.includes(normalized);
}
