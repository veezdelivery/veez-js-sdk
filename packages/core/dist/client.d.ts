import { VeezClientConfig, QuoteRequest, QuoteResponse, CreateOrderRequest, OrderResponse, TrackingDetails, ActivateConnectionRequest, ActivateConnectionResponse, CreateConnectionRequest, UpdateConnectionRequest, ListConnectionsResponse, MerchantConnection, DeliverOrderRequest, ConsolidateBatchesRequest, MerchantProfileResponse, UpdateMerchantSettingsRequest } from './types';
export declare class VeezClient {
    private apiKey;
    private baseUrl;
    private siteUrl?;
    private platform;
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
}
