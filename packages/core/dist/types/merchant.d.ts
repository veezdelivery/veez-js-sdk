import { CountryRules, MerchantPaymentPreference, OrganizationSummary } from '../recipientTypes';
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
