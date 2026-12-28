import { OrganizationSummary, CountryRules, MerchantPaymentPreference } from './recipientTypes';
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
export type QuoteLocationInput = string | LatLng | {
    lat?: number;
    lng?: number;
    address?: string;
    warehouse_id?: string;
    warehouseId?: string;
    id?: string;
    [key: string]: unknown;
};
export interface QuoteRequest {
    origin?: QuoteLocationInput;
    destination: QuoteLocationInput;
    pickup_stops?: RouteStop[];
    stops?: RouteStop[];
    pickup_locations?: RouteStop[];
    stops_count?: number;
    is_multi_stop?: boolean;
    zone?: string | null;
    package_type?: string;
    total_weight_kg?: number;
    shipping_classes?: string[];
    line_items?: Array<Record<string, unknown>>;
    handling_fee?: number;
    prep_time_mins?: number;
    preparation_time_minutes?: number;
    warehouse_id?: string;
    warehouseId?: string;
    allowed_cartypes?: string[];
    allowed_vehicle_types?: string[];
    max_distance_km?: number | null;
    maxDistanceKm?: number | null;
}
export interface QuoteRate {
    id: string;
    name: string;
    recommended: boolean;
    eligible: boolean;
    ineligible_reason: string | null;
    max_delivery_distance_km?: number | null;
    max_weight_kg?: number | null;
    image?: string;
    cost: number;
    cost_formatted: string;
    currency_symbol: string;
    currency_code: string;
    prep_time_minutes: number;
    travel_time_minutes: number;
    estimated_minutes: number;
    estimated_pickup_time: string;
    estimated_delivery_time: string;
    distance_km: number;
    flat_fare_applied?: boolean;
    flat_fare_from_km?: number | null;
    flat_fare_amount?: number | null;
    veez_plus_eligible?: boolean;
    veez_plus_uses_quota?: boolean;
    veez_plus_remaining_quotas?: number | null;
}
export interface QuoteResponse {
    success: boolean;
    is_test: boolean;
    country_code?: string | null;
    currency_code?: string;
    currency_symbol?: string;
    origin: Record<string, unknown>;
    destination: QuoteLocationInput;
    stops: RouteStop[];
    stops_count: number;
    is_multi_stop: boolean;
    distance_km: number;
    prep_time_minutes: number;
    travel_time_minutes: number;
    estimated_duration_minutes: number;
    estimated_pickup_time: string;
    estimated_delivery_time: string;
    recommended_vehicle_id: string | null;
    evaluated_weight_kg: number;
    matched_rule?: Record<string, unknown> | null;
    veez_plus?: Record<string, unknown> | null;
    rates: QuoteRate[];
}
export interface CreateOrderRequest {
    /** Obligatorio salvo que use_saved_recipient sea true y el destinatario tenga dirección predeterminada. */
    dropoff_address?: string;
    dropoff_unit_number?: string;
    unit_number?: string;
    pickup_address?: string;
    pickup_coords?: LatLng;
    dropoff_coords?: LatLng;
    idempotency_key?: string;
    ecommerce_order_id?: string | number;
    source?: string;
    customer_name?: string;
    customer_phone?: string;
    customer_email?: string;
    /** Identificación tributaria multi-país obligatoria del destinatario (RUT, DNI, RUC, CUIT, RFC, CPF, NIT, SSN/EIN, NIF). */
    customer_tax_id?: string;
    /** Alias retrocompatible de customer_tax_id. */
    customer_rut?: string;
    recipient_rut?: string;
    recipient_tax_id?: string;
    tax_id?: string;
    vat?: string;
    /** Sobrescribe el auto-guardado en Mis Destinatarios para este envío puntual. */
    save_recipient?: boolean;
    saveRecipient?: boolean;
    /** Si es true, completa datos de contacto/dirección faltantes desde Mis Destinatarios de la organización. */
    use_saved_recipient?: boolean;
    pickup_stops?: RouteStop[];
    stops?: RouteStop[];
    pickup_locations?: RouteStop[];
    stops_count?: number;
    is_multi_stop?: boolean;
    selected_rate_id?: string;
    vehicle_type?: string;
    selected_vehicle_type?: string;
    package_type?: string;
    total_pieces?: number;
    packages?: PackageItem[];
    handling_fee?: number;
    prep_time_mins?: number;
    preparation_time_minutes?: number;
    allowed_cartypes?: string[];
    allowed_vehicle_types?: string[];
    customer_notes?: string;
    order_notes?: string;
    order_total?: number;
    payment_mode?: 'prepaid' | 'cod' | 'wallet' | 'mercadopago' | 'card' | 'cash_on_delivery' | 'veez_plus' | 'veez_plus_copay';
    payment_preference?: MerchantPaymentPreference | 'prepaid' | 'cod' | 'cash_on_delivery' | 'veez_plus' | 'veez_plus_copay';
    veez_plus_mode?: 'none' | 'veez_plus_window' | 'veez_plus_express';
    total_weight_kg?: number;
    shipping_classes?: string[];
    line_items?: StopItem[];
    dispatch_mode?: 'immediate' | 'scheduled' | 'batch';
    scheduled_timestamp?: number | string | null;
    zone?: string | null;
    webhook_url?: string;
    api_secret?: string;
    warehouse_id?: string;
    warehouseId?: string;
    reject_if_closed?: boolean;
}
export interface OrderResponse {
    success: boolean;
    is_test?: boolean;
    org_id?: string;
    country_code?: string | null;
    currency_code?: string;
    booking_id: string;
    reference?: string;
    status: CanonicalBookingStatus | string;
    tracking_url: string;
    car_type?: string;
    trip_cost?: number;
    tripdate?: number;
    is_scheduled?: boolean;
    is_auto_scheduled?: boolean;
    scheduled_pickup_at?: string | null;
    auto_scheduled_reason?: string | null;
    total_pieces?: number;
    packages?: PackageItem[];
    pin?: string | null;
    otp?: string | null;
    pickup_pin?: string | null;
    return_pin?: string | null;
    failure_reason_code?: FailureReasonCode | null;
    unconfigured_pickup_warning?: boolean;
    message?: string;
    is_duplicate?: boolean;
}
export interface DeliverOrderRequest {
    driver_id?: string;
    coords?: LatLng;
    photo_url?: string;
    signature_url?: string;
    pin?: string;
    geofence_radius?: number;
}
export interface ConsolidateBatchesRequest {
    geohash_zone?: string;
    target_car_type: string;
}
export type CanonicalBookingStatus = 'PAYMENT_PENDING' | 'SCHEDULED' | 'NEW' | 'ACCEPTED' | 'ARRIVED' | 'PICKED_UP' | 'STARTED' | 'REACHED' | 'COMPLETE' | 'RETURNING_TO_SENDER' | 'RETURN_ORIGIN_UNAVAILABLE' | 'RETURNED_TO_SENDER' | 'RETURN_DISPUTED' | 'FAILED_DELIVERY' | 'RESCHEDULED' | 'CANCELLED';
export type FailureReasonCode = 'RECEIVER_ABSENT' | 'BAD_ADDRESS' | 'REJECTED_BY_RECEIVER' | 'ACCESS_DENIED' | 'PACKAGE_DAMAGED' | 'OTHER';
export interface TrackingDriver {
    name: string;
    image?: string | null;
    vehicle?: string | null;
    vehicle_model?: string | null;
    vehicle_number?: string | null;
    plate?: string | null;
    rating?: number | null;
    reputation?: number | null;
    location?: LatLng;
}
export interface WebhookStatusPayload {
    order_id: string;
    raw_order_id?: string | null;
    ecommerce_order_id?: string | null;
    booking_id: string;
    reference?: string;
    status: string;
    substatus?: string | null;
    internal_status?: CanonicalBookingStatus | string;
    failure_reason_code?: FailureReasonCode | null;
    driver?: TrackingDriver | null;
    driver_name?: string | null;
    driver_image?: string | null;
    vehicle_model?: string | null;
    vehicle_number?: string | null;
    pin?: string | null;
    otp?: string | null;
    pickup_pin?: string | null;
    return_pin?: string | null;
    tracking_url?: string | null;
}
export interface TrackingDetails {
    success: boolean;
    reference: string;
    org_id?: string | null;
    country_code?: string | null;
    currency_code?: string | null;
    is_test?: boolean;
    booking_id?: string;
    pin?: string | null;
    otp?: string | null;
    pickup_pin?: string | null;
    return_pin?: string | null;
    tracking_url?: string;
    status: CanonicalBookingStatus | string;
    external_status?: string;
    failure_reason_code?: FailureReasonCode | null;
    total_pieces?: number;
    packages?: PackageItem[];
    driver?: TrackingDriver | null;
    pickup?: Record<string, unknown> | null;
    drop?: Record<string, unknown> | null;
    created_at?: string | number | null;
    scheduled_for?: string | number | null;
}
export type IntegrationPlatform = 'woocommerce' | 'shopify' | 'tiendanube' | 'odoo' | 'mercadolibre' | 'api' | 'mcp';
export type ConnectionAuthModel = 'global_key_per_conn_secret' | 'legacy' | 'oauth';
export type ConnectionEnvironment = 'production' | 'staging' | 'local' | 'live' | 'test';
export type McpScope = 'lectura' | 'escritura' | 'ambos';
export interface MerchantConnection {
    id: string;
    merchantUid: string;
    name: string;
    host: string;
    siteUrl: string;
    platform: string;
    environment: ConnectionEnvironment;
    status: 'active' | 'paused' | 'suspended' | 'revoked';
    authModel?: ConnectionAuthModel;
    authType: 'merchant_key' | 'connection_key' | 'global_key_secret' | 'oauth';
    isLegacy?: boolean;
    isTestMode?: boolean;
    mcpScope?: McpScope;
    warehouseId?: string | null;
    autoSaveRecipients?: boolean | null;
    allowedCartypes?: string[] | null;
    maxDistanceKm?: number | null;
    apiKey?: string;
    testApiKey?: string;
    apiSecret?: string;
    secretPrefix?: string;
    secretLast4?: string;
    oneTimeSecret?: string;
    globalApiKey?: string;
    quotesCount?: number;
    ordersCount?: number;
    lastPingAt?: string | null;
}
export interface ActivateConnectionRequest {
    site_url: string;
    name?: string;
    platform?: IntegrationPlatform;
    plugin_version?: string;
    warehouse_id?: string | null;
    webhook_url?: string | null;
    auto_save_recipients?: boolean | null;
}
export interface ActivateConnectionResponse {
    success: boolean;
    activated: boolean;
    approval_required: boolean;
    organization?: OrganizationSummary;
    connection: MerchantConnection;
}
export interface CreateConnectionRequest {
    /** Obligatorio para ecommerce/ERP; opcional para plataformas 'api' o 'mcp'. */
    site_url?: string;
    name?: string;
    platform?: IntegrationPlatform;
    dedicated_key?: boolean;
    auth_model?: 'global_key_per_conn_secret' | 'legacy';
    authModel?: 'global_key_per_conn_secret' | 'legacy';
    environment?: 'live' | 'test';
    mcp_scope?: McpScope;
    mcpScope?: McpScope;
    warehouse_id?: string | null;
    webhook_url?: string | null;
    auto_save_recipients?: boolean | null;
    autoSaveRecipients?: boolean | null;
    allowed_cartypes?: string[] | null;
    max_distance_km?: number | null;
}
export interface CreateConnectionResponse {
    success: boolean;
    connection: MerchantConnection;
    oneTimeSecret?: string;
    globalApiKey?: string;
}
export interface RotateConnectionKeyResponse {
    success: boolean;
    connection: MerchantConnection;
    oneTimeSecret?: string;
    globalApiKey?: string;
}
export interface UpdateConnectionRequest {
    name?: string;
    status?: 'active' | 'paused';
    warehouse_id?: string | null;
    webhook_url?: string | null;
    host_pinned?: boolean;
    mcp_scope?: McpScope;
    mcpScope?: McpScope;
    auto_save_recipients?: boolean | null;
    autoSaveRecipients?: boolean | null;
    allowed_cartypes?: string[] | null;
    allowedCartypes?: string[] | null;
    max_distance_km?: number | null;
    maxDistanceKm?: number | null;
}
export interface ListConnectionsResponse {
    success: boolean;
    total: number;
    active_count: number;
    connections: MerchantConnection[];
}
export interface MerchantProfileResponse {
    success: boolean;
    organization?: OrganizationSummary;
    country_rules?: CountryRules;
    merchant: OrganizationSummary & {
        uid: string;
        apiKey?: string;
        testApiKey?: string;
        storeName?: string;
        storeAddress?: string;
        storePhone?: string;
        storeEmail?: string;
        status?: string;
        integration_status?: string;
        prep_time_mins?: number;
        preparation_time_minutes?: number;
        sender_info?: Record<string, unknown>;
        dispatch_settings?: Record<string, unknown>;
        locations?: Record<string, unknown> | Array<Record<string, unknown>>;
        vehicle_rules?: Array<Record<string, unknown>>;
    };
    connection: Partial<MerchantConnection> | null;
}
export interface MerchantVehicleWeightBracket {
    max_kg: number;
    vehicle_type: string;
    name?: string;
    pos?: number;
}
export interface MerchantVehicleRulesInput {
    mode?: 'hybrid' | 'weight' | 'shipping_class';
    shipping_class_mapping?: Record<string, string>;
    weight_brackets?: MerchantVehicleWeightBracket[];
}
export interface UpdateMerchantSettingsRequest {
    prep_time_mins?: number;
    preparation_time_minutes?: number;
    businessName?: string;
    storeName?: string;
    storeAddress?: string;
    store_address?: string;
    storePhone?: string;
    webhook_url?: string | null;
    payment_preference?: MerchantPaymentPreference;
    payment_method?: MerchantPaymentPreference;
    vehicle_rules?: MerchantVehicleRulesInput | Array<Record<string, unknown>>;
    auto_save_recipients?: boolean;
    autoSaveRecipients?: boolean;
    mcp_scope?: 'ambos' | 'lectura' | 'escritura' | 'mcp:read' | 'mcp:write' | 'mcp:all';
    sender_info?: Record<string, unknown>;
    dispatch_settings?: Record<string, unknown>;
}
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
