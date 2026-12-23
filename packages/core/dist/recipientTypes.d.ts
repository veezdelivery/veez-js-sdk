export interface RecipientAddressInput {
    id?: string;
    label?: string;
    address: string;
    lat?: number;
    lng?: number;
    placeId?: string | null;
    place_id?: string | null;
    comuna?: string | null;
    commune?: string | null;
    comunaId?: string | null;
    comuna_id?: string | null;
    region?: string | null;
    regionId?: string | null;
    region_id?: string | null;
    state?: string | null;
    city?: string | null;
    postalCode?: string | null;
    postal_code?: string | null;
    countryCode?: string | null;
    country_code?: string | null;
    unitNumber?: string;
    unit_number?: string;
    instructions?: string;
    isDefault?: boolean;
}
export interface RecipientAddress {
    id: string;
    label?: string;
    address: string;
    lat?: number;
    lng?: number;
    placeId?: string | null;
    countryCode?: string | null;
    regionId?: string | null;
    region?: string | null;
    comunaId?: string | null;
    comuna?: string | null;
    unitNumber?: string;
    instructions?: string;
    isDefault?: boolean;
    usageCount?: number;
    lastUsedAt?: number | null;
    createdAt?: number;
}
export interface Recipient {
    id: string;
    orgId?: string;
    countryCode?: string;
    cleanTaxId: string;
    formattedTaxId: string;
    firstName?: string;
    lastName?: string;
    fullName: string;
    phone?: string;
    maskedPhone?: string;
    email?: string;
    notes?: string;
    defaultAddressId?: string | null;
    addresses: RecipientAddress[];
    source?: string;
    lastSource?: string;
    totalShipments?: number;
    lastShipmentAt?: number | null;
    createdAt?: number;
    updatedAt?: number;
}
export interface ListRecipientsParams {
    q?: string;
    query?: string;
    source?: string;
    limit?: number;
    page?: number;
    pageSize?: number;
}
export interface RecipientsKpis {
    totalRecipients: number;
    totalAddresses: number;
    totalShipments: number;
}
export interface RecipientsListResponse {
    success: boolean;
    org_id?: string;
    country_code?: string | null;
    auto_save_recipients?: boolean;
    total: number;
    page?: number;
    pageSize?: number;
    totalPages?: number;
    hasMore?: boolean;
    kpis?: RecipientsKpis;
    recipients: Recipient[];
}
export interface UpsertRecipientRequest {
    tax_id?: string;
    taxId?: string;
    rut?: string;
    first_name?: string;
    firstName?: string;
    last_name?: string;
    lastName?: string;
    full_name?: string;
    fullName?: string;
    phone?: string;
    email?: string;
    notes?: string;
    source?: string;
    addresses?: RecipientAddressInput[];
}
export interface UpdateRecipientRequest {
    first_name?: string;
    firstName?: string;
    last_name?: string;
    lastName?: string;
    full_name?: string;
    fullName?: string;
    phone?: string;
    email?: string;
    notes?: string;
    source?: string;
    replace_addresses?: boolean;
    addresses?: RecipientAddressInput[];
}
export interface BulkDeleteRecipientsResponse {
    success: boolean;
    deleted: boolean;
    deletedCount: number;
    ids: string[];
}
export interface ImportRecipientsBatchResponse {
    success: boolean;
    importedCount: number;
    failedCount: number;
    imported: Array<{
        id: string;
        formattedTaxId: string;
        fullName: string;
    }>;
    failed: Array<{
        index: number;
        taxId: string;
        error: string;
    }>;
}
export interface StartRecipientImportJobRequest {
    fileName?: string;
    totalCount?: number;
    hasMoreChunks?: boolean;
    items?: UpsertRecipientRequest[];
}
export interface StartRecipientImportJobResponse {
    success: boolean;
    jobId: string;
    status: string;
    totalCount: number;
    nextChunkIndex: number;
}
export interface AppendRecipientImportChunkRequest {
    chunkStartIndex?: number;
    items: UpsertRecipientRequest[];
    isLastChunk?: boolean;
}
export interface RecipientImportJobResponse {
    success: boolean;
    job: {
        id: string;
        orgId: string;
        status: string;
        phase?: string;
        progressPercent?: number;
        totalCount: number;
        completedCount: number;
        importedCount: number;
        failedCount: number;
        [key: string]: unknown;
    };
}
export type DeclarativeFormatType = 'digits' | 'alphanumeric' | 'alphanumeric_hyphen';
export type ChecksumAlgorithm = 'none' | 'mod11_dv_k' | 'mod11_weights_5432765432' | 'mod11_weights_41_3' | 'mod11_double_11' | 'mod11_double_14' | 'mod10_weights_2987634' | 'mod11_weights_43298765432' | 'mod23_alpha' | 'mod10_entity_alnum' | 'alnum_date_yymmdd';
export type MerchantPaymentPreference = 'wallet' | 'mercadopago' | 'card';
export interface CountryIdentityScopeRule {
    docType: string;
    label: string;
    placeholder?: string;
    formatType: DeclarativeFormatType;
    minLength: number;
    maxLength: number;
    checksumAlgorithm?: ChecksumAlgorithm;
    hasNativeChecksum?: boolean;
    allowedPrefixes?: string[];
    disallowedPrefixes?: string[];
    rem1Digit?: 0 | 1 | 9;
    allowShortDigitsUpTo?: number;
    hyphenGroups?: number[];
}
export interface CountryRules {
    countryCode: string;
    countryName?: string;
    currencyCode: string;
    currencySymbol: string;
    currencyDecimals: number;
    dialCode: string;
    timezone: string;
    admin1Label: string;
    admin2Label: string;
    hasNativeChecksum: boolean;
    personal: CountryIdentityScopeRule;
    company: CountryIdentityScopeRule;
}
export interface OrganizationSummary {
    orgId: string;
    companyId: string;
    businessName: string;
    storeName: string;
    taxId: string;
    cleanTaxId?: string;
    countryCode: string | null;
    countryLocked?: boolean;
    currencyCode: string | null;
    timezone?: string | null;
    walletBalance?: number;
    payment_preference?: MerchantPaymentPreference;
    payment_method?: MerchantPaymentPreference;
    auto_save_recipients?: boolean;
    mcp_scope?: string;
    status?: string;
    isCurrent?: boolean;
    country_rules?: CountryRules;
}
export interface ListOrganizationsResponse {
    success: boolean;
    currentOrgId: string;
    activeOrgId: string | null;
    organizations: OrganizationSummary[];
}
export interface MerchantWarehouse {
    id: string;
    name: string;
    address: string;
    lat: number | null;
    lng: number | null;
    latitude?: number | null;
    longitude?: number | null;
    phone?: string;
    countryCode?: string | null;
    country_code?: string | null;
    regionId?: string | null;
    region?: string | null;
    comunaId?: string | null;
    comuna?: string | null;
    cutoff_time?: string | null;
    prep_time_mins?: number | null;
    timezone?: string;
    operating_hours?: Record<string, unknown>;
    holidays_active?: boolean;
    ignore_dc_preparation_days?: boolean;
    allowed_cartypes?: string[] | null;
    max_distance_km?: number | null;
    is_default?: boolean;
}
export interface ListWarehousesResponse {
    success: boolean;
    organization: OrganizationSummary;
    country_rules?: CountryRules;
    warehouses: MerchantWarehouse[];
}
export interface CountryCarType {
    id: string;
    name: string;
    extra_info?: string;
    image?: string;
    status: string;
    country_code?: string | null;
    currency_code?: string | null;
    shipping_classes?: string[];
    max_weight_kg?: number | null;
    max_delivery_distance_km?: number | null;
}
export interface ListCarTypesResponse {
    success: boolean;
    country_code: string | null;
    currency_code: string | null;
    cartypes: CountryCarType[];
}
