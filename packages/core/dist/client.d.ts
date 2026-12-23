import { VeezClientConfig, QuoteRequest, QuoteResponse, CreateOrderRequest, OrderResponse, TrackingDetails, ActivateConnectionRequest, ActivateConnectionResponse, CreateConnectionRequest, UpdateConnectionRequest, ListConnectionsResponse, MerchantConnection, DeliverOrderRequest, ConsolidateBatchesRequest, MerchantProfileResponse, UpdateMerchantSettingsRequest } from './types';
import { Recipient, ListRecipientsParams, RecipientsListResponse, UpsertRecipientRequest, UpdateRecipientRequest, BulkDeleteRecipientsResponse, ImportRecipientsBatchResponse, StartRecipientImportJobRequest, StartRecipientImportJobResponse, AppendRecipientImportChunkRequest, RecipientImportJobResponse, ListOrganizationsResponse, ListWarehousesResponse, ListCarTypesResponse } from './recipientTypes';
export declare class VeezClient {
    private apiKey;
    private apiSecret?;
    private baseUrl;
    private siteUrl?;
    private platform;
    private pluginVersion?;
    private isTestMode;
    private telemetry;
    constructor(config: VeezClientConfig);
    private request;
    getShippingQuote(params: QuoteRequest): Promise<QuoteResponse>;
    createOrder(params: CreateOrderRequest): Promise<OrderResponse>;
    getOrder(id: string): Promise<OrderResponse>;
    cancelOrder(id: string, reason?: string): Promise<{
        success: boolean;
        booking_id: string;
        status: string;
    }>;
    deliverOrder(id: string, params?: DeliverOrderRequest): Promise<{
        success: boolean;
        [key: string]: unknown;
    }>;
    consolidateBatches(params: ConsolidateBatchesRequest): Promise<{
        success: boolean;
        [key: string]: unknown;
    }>;
    getTrackingDetails(reference: string): Promise<TrackingDetails>;
    getMerchantProfile(): Promise<MerchantProfileResponse>;
    listOrganizations(): Promise<ListOrganizationsResponse>;
    listWarehouses(): Promise<ListWarehousesResponse>;
    listCarTypes(): Promise<ListCarTypesResponse>;
    updateMerchantSettings(params: UpdateMerchantSettingsRequest): Promise<{
        success: boolean;
        message: string;
        merchant: Record<string, unknown>;
    }>;
    activateConnection(params: ActivateConnectionRequest): Promise<ActivateConnectionResponse>;
    listConnections(): Promise<ListConnectionsResponse>;
    createConnection(params: CreateConnectionRequest): Promise<{
        success: boolean;
        connection: MerchantConnection;
    }>;
    updateConnection(connectionId: string, params: UpdateConnectionRequest): Promise<{
        success: boolean;
        connection: MerchantConnection;
    }>;
    rotateConnectionKey(connectionId: string): Promise<{
        success: boolean;
        connection: MerchantConnection;
    }>;
    deleteConnection(connectionId: string): Promise<{
        success: boolean;
        deleted: boolean;
        connectionId: string;
    }>;
    listRecipients(params?: ListRecipientsParams): Promise<RecipientsListResponse>;
    getRecipient(taxId: string): Promise<{
        success: boolean;
        recipient: Recipient;
    }>;
    upsertRecipient(params: UpsertRecipientRequest): Promise<{
        success: boolean;
        recipient: Recipient;
    }>;
    updateRecipient(taxId: string, params: UpdateRecipientRequest): Promise<{
        success: boolean;
        recipient: Recipient;
    }>;
    deleteRecipient(taxId: string): Promise<{
        success: boolean;
        deleted: boolean;
        id: string;
    }>;
    deleteRecipientAddress(taxId: string, addressId: string): Promise<{
        success: boolean;
        recipient: Recipient;
    }>;
    setDefaultRecipientAddress(taxId: string, addressId: string): Promise<{
        success: boolean;
        recipient: Recipient;
    }>;
    bulkDeleteRecipients(taxIds: string[]): Promise<BulkDeleteRecipientsResponse>;
    importRecipients(items: UpsertRecipientRequest[]): Promise<ImportRecipientsBatchResponse>;
    startRecipientImportJob(params: StartRecipientImportJobRequest): Promise<StartRecipientImportJobResponse>;
    appendRecipientImportChunk(jobId: string, params: AppendRecipientImportChunkRequest): Promise<{
        success: boolean;
        jobId: string;
        nextChunkIndex: number;
        status: string;
    }>;
    getRecipientImportJob(jobId: string): Promise<RecipientImportJobResponse>;
    dismissRecipientImportJob(jobId: string): Promise<{
        success: boolean;
        dismissed: boolean;
        jobId: string | null;
    }>;
}
