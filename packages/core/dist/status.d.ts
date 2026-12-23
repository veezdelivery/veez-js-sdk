import { CanonicalBookingStatus } from './types';
export declare const BOOKING_STATUSES: {
    readonly PAYMENT_PENDING: "PAYMENT_PENDING";
    readonly SCHEDULED: "SCHEDULED";
    readonly NEW: "NEW";
    readonly ACCEPTED: "ACCEPTED";
    readonly ARRIVED: "ARRIVED";
    readonly PICKED_UP: "PICKED_UP";
    readonly STARTED: "STARTED";
    readonly REACHED: "REACHED";
    readonly COMPLETE: "COMPLETE";
    readonly RETURNING_TO_SENDER: "RETURNING_TO_SENDER";
    readonly RETURN_ORIGIN_UNAVAILABLE: "RETURN_ORIGIN_UNAVAILABLE";
    readonly RETURNED_TO_SENDER: "RETURNED_TO_SENDER";
    readonly RETURN_DISPUTED: "RETURN_DISPUTED";
    readonly FAILED_DELIVERY: "FAILED_DELIVERY";
    readonly RESCHEDULED: "RESCHEDULED";
    readonly CANCELLED: "CANCELLED";
};
export declare const TERMINAL_BOOKING_STATUSES: readonly CanonicalBookingStatus[];
export declare const IN_TRANSIT_BOOKING_STATUSES: readonly CanonicalBookingStatus[];
export declare const FAILURE_REASON_CODES: {
    readonly RECEIVER_ABSENT: "RECEIVER_ABSENT";
    readonly BAD_ADDRESS: "BAD_ADDRESS";
    readonly REJECTED_BY_RECEIVER: "REJECTED_BY_RECEIVER";
    readonly ACCESS_DENIED: "ACCESS_DENIED";
    readonly PACKAGE_DAMAGED: "PACKAGE_DAMAGED";
    readonly OTHER: "OTHER";
};
/**
 * Normaliza estados legados (ej. PENDING_PAYMENT, PICKEDUP, COMPLETED, DELIVERED)
 * al contrato canónico de estados de VeezDelivery.
 */
export declare function normalizeBookingStatus(status: string): CanonicalBookingStatus | string;
export declare function isTerminalBookingStatus(status: string): boolean;
export declare function isInTransitBookingStatus(status: string): boolean;
