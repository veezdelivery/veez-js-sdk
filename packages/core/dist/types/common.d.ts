export interface LatLng {
    lat: number;
    lng: number;
}
export interface Address {
    address: string;
    coords?: LatLng;
    number?: string;
    instructions?: string;
}
export interface StopItem {
    id?: string | number;
    title: string;
    name?: string;
    quantity?: number;
    price?: number;
    sku?: string;
    weight_kg?: number;
    [key: string]: unknown;
}
export interface PackageItem {
    piece_index?: number;
    total_pieces?: number;
    package_id?: string;
    barcode?: string;
    description?: string;
    weight_kg?: number;
    scanned_at_pickup?: boolean;
    scanned_at_delivery?: boolean;
}
export interface RouteStop {
    sequence?: number;
    type?: 'pickup' | 'dropoff';
    warehouse_id?: string;
    warehouseId?: string;
    warehouse_name?: string;
    warehouseName?: string;
    name?: string;
    address?: string;
    lat?: number;
    lng?: number;
    instructions?: string;
    contact_phone?: string;
    contact_name?: string;
    phone?: string;
    items?: StopItem[];
    status?: string;
    [key: string]: unknown;
}
export type CanonicalBookingStatus = 'PAYMENT_PENDING' | 'SCHEDULED' | 'NEW' | 'ACCEPTED' | 'ARRIVED' | 'PICKED_UP' | 'STARTED' | 'REACHED' | 'COMPLETE' | 'RETURNING_TO_SENDER' | 'RETURN_ORIGIN_UNAVAILABLE' | 'RETURNED_TO_SENDER' | 'RETURN_DISPUTED' | 'FAILED_DELIVERY' | 'RESCHEDULED' | 'CANCELLED';
export type FailureReasonCode = 'RECEIVER_ABSENT' | 'BAD_ADDRESS' | 'REJECTED_BY_RECEIVER' | 'ACCESS_DENIED' | 'PACKAGE_DAMAGED' | 'OTHER';
export interface VeezClientConfig {
    /** Clave API pública global de la cuenta/organización (vz_acc_...) o clave legado (vz_live_... / vz_test_...). */
    apiKey: string;
    /** Secret único de la conexión (vz_sec_live_... o vz_sec_test_...) enviado en header X-API-Secret. Obligatorio con claves globales vz_acc_... */
    apiSecret?: string;
    baseUrl?: string;
    /** Website / hosting origin URL (sent as X-Store-Url for multi-connection tracking). */
    siteUrl?: string;
    /** Integration platform identifier (sent as X-Platform, defaults to 'api'). */
    platform?: string;
    /** Optional integration or plugin version (sent as X-Plugin-Version). */
    pluginVersion?: string;
    /** Activa modo pruebas/sandbox enviando el header X-Test-Mode: true. */
    isTestMode?: boolean;
    /** Opt-in: report SDK network and 5xx API errors to Sentry (never sends apiKey or PII). */
    enableTelemetry?: boolean;
    /** Optional custom Sentry DSN override when enableTelemetry is true. */
    sentryDsn?: string;
}
