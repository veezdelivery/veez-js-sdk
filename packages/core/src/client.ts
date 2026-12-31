import {
  VeezClientConfig,
  QuoteRequest,
  QuoteResponse,
  CreateOrderRequest,
  OrderResponse,
  TrackingDetails,
  ActivateConnectionRequest,
  ActivateConnectionResponse,
  CreateConnectionRequest,
  CreateConnectionResponse,
  RotateConnectionKeyResponse,
  UpdateConnectionRequest,
  ListConnectionsResponse,
  MerchantConnection,
  DeliverOrderRequest,
  ConsolidateBatchesRequest,
  MerchantProfileResponse,
  UpdateMerchantSettingsRequest
} from './types';
import {
  Recipient,
  ListRecipientsParams,
  RecipientsListResponse,
  UpsertRecipientRequest,
  UpdateRecipientRequest,
  BulkDeleteRecipientsResponse,
  ImportRecipientsBatchResponse,
  StartRecipientImportJobRequest,
  StartRecipientImportJobResponse,
  AppendRecipientImportChunkRequest,
  RecipientImportJobResponse,
  ListOrganizationsResponse,
  ListWarehousesResponse,
  ListCarTypesResponse
} from './recipientTypes';
import { VeezHttpTransport, buildQueryString } from './httpTransport';

export class VeezClient {
  private readonly transport: VeezHttpTransport;

  constructor(config: VeezClientConfig) {
    this.transport = new VeezHttpTransport(config);
  }

  // --- COTIZACIÓN Y ENVÍOS ---
  public async getShippingQuote(params: QuoteRequest): Promise<QuoteResponse> {
    return this.transport.request<QuoteResponse>('/shipping/quote', { method: 'POST', body: JSON.stringify(params) });
  }

  public async createOrder(params: CreateOrderRequest): Promise<OrderResponse> {
    const headers: Record<string, string> = {};
    if (params.idempotency_key) headers['idempotency-key'] = params.idempotency_key;
    return this.transport.request<OrderResponse>('/orders', { method: 'POST', headers, body: JSON.stringify(params) });
  }

  public async getOrder(id: string): Promise<OrderResponse> {
    return this.transport.request<OrderResponse>(`/orders/${encodeURIComponent(id)}`, { method: 'GET' });
  }

  public async cancelOrder(id: string, reason?: string): Promise<{ success: boolean; booking_id: string; status: string }> {
    return this.transport.request<{ success: boolean; booking_id: string; status: string }>(`/orders/${encodeURIComponent(id)}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    });
  }

  public async deliverOrder(id: string, params: DeliverOrderRequest = {}): Promise<{ success: boolean; [key: string]: unknown }> {
    return this.transport.request<{ success: boolean; [key: string]: unknown }>(`/orders/${encodeURIComponent(id)}/deliver`, {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public async consolidateBatches(params: ConsolidateBatchesRequest): Promise<{ success: boolean; [key: string]: unknown }> {
    return this.transport.request<{ success: boolean; [key: string]: unknown }>('/orders/consolidate', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public async getTrackingDetails(reference: string): Promise<TrackingDetails> {
    return this.transport.request<TrackingDetails>(`/tracking/${encodeURIComponent(reference)}`, { method: 'GET' });
  }

  // --- ORGANIZACIÓN, BODEGAS Y VEHÍCULOS MULTI-PAÍS ---
  public async getMerchantProfile(): Promise<MerchantProfileResponse> {
    return this.transport.request<MerchantProfileResponse>('/merchants/me', { method: 'GET' });
  }

  public async listOrganizations(): Promise<ListOrganizationsResponse> {
    return this.transport.request<ListOrganizationsResponse>('/merchants/organizations', { method: 'GET' });
  }

  public async listWarehouses(): Promise<ListWarehousesResponse> {
    return this.transport.request<ListWarehousesResponse>('/merchants/warehouses', { method: 'GET' });
  }

  public async listCarTypes(): Promise<ListCarTypesResponse> {
    return this.transport.request<ListCarTypesResponse>('/merchants/cartypes', { method: 'GET' });
  }

  public async updateMerchantSettings(params: UpdateMerchantSettingsRequest): Promise<{ success: boolean; message: string; merchant: Record<string, unknown> }> {
    return this.transport.request<{ success: boolean; message: string; merchant: Record<string, unknown> }>('/merchants/settings', {
      method: 'PATCH',
      body: JSON.stringify(params)
    });
  }

  // --- CONEXIONES POR SITIO WEB / HOSTING ---
  public async activateConnection(params: ActivateConnectionRequest): Promise<ActivateConnectionResponse> {
    return this.transport.request<ActivateConnectionResponse>('/merchants/connections/activate', { method: 'POST', body: JSON.stringify(params) });
  }

  public async listConnections(): Promise<ListConnectionsResponse> {
    return this.transport.request<ListConnectionsResponse>('/merchants/connections', { method: 'GET' });
  }

  public async createConnection(params: CreateConnectionRequest): Promise<CreateConnectionResponse> {
    return this.transport.request<CreateConnectionResponse>('/merchants/connections', { method: 'POST', body: JSON.stringify(params) });
  }

  public async updateConnection(connectionId: string, params: UpdateConnectionRequest): Promise<{ success: boolean; connection: MerchantConnection }> {
    return this.transport.request<{ success: boolean; connection: MerchantConnection }>(`/merchants/connections/${encodeURIComponent(connectionId)}`, {
      method: 'PATCH',
      body: JSON.stringify(params)
    });
  }

  public async rotateConnectionKey(connectionId: string): Promise<RotateConnectionKeyResponse> {
    return this.transport.request<RotateConnectionKeyResponse>(`/merchants/connections/${encodeURIComponent(connectionId)}/rotate-key`, { method: 'POST' });
  }

  public async deleteConnection(connectionId: string): Promise<{ success: boolean; deleted: boolean; connectionId: string }> {
    return this.transport.request<{ success: boolean; deleted: boolean; connectionId: string }>(`/merchants/connections/${encodeURIComponent(connectionId)}`, { method: 'DELETE' });
  }

  // --- MIS DESTINATARIOS (RECIPIENTS) ---
  public async listRecipients(params?: ListRecipientsParams): Promise<RecipientsListResponse> {
    const qs = buildQueryString(params as Record<string, string | number | boolean | undefined>);
    return this.transport.request<RecipientsListResponse>(`/recipients${qs}`, { method: 'GET' });
  }

  public async getRecipient(taxId: string): Promise<{ success: boolean; recipient: Recipient }> {
    return this.transport.request<{ success: boolean; recipient: Recipient }>(`/recipients/${encodeURIComponent(taxId)}`, { method: 'GET' });
  }

  public async upsertRecipient(params: UpsertRecipientRequest): Promise<{ success: boolean; recipient: Recipient }> {
    return this.transport.request<{ success: boolean; recipient: Recipient }>('/recipients', { method: 'POST', body: JSON.stringify(params) });
  }

  public async updateRecipient(taxId: string, params: UpdateRecipientRequest): Promise<{ success: boolean; recipient: Recipient }> {
    return this.transport.request<{ success: boolean; recipient: Recipient }>(`/recipients/${encodeURIComponent(taxId)}`, {
      method: 'PUT',
      body: JSON.stringify(params)
    });
  }

  public async deleteRecipient(taxId: string): Promise<{ success: boolean; deleted: boolean; id: string }> {
    return this.transport.request<{ success: boolean; deleted: boolean; id: string }>(`/recipients/${encodeURIComponent(taxId)}`, { method: 'DELETE' });
  }

  public async deleteRecipientAddress(taxId: string, addressId: string): Promise<{ success: boolean; recipient: Recipient }> {
    return this.transport.request<{ success: boolean; recipient: Recipient }>(
      `/recipients/${encodeURIComponent(taxId)}/addresses/${encodeURIComponent(addressId)}`,
      { method: 'DELETE' }
    );
  }

  public async setDefaultRecipientAddress(taxId: string, addressId: string): Promise<{ success: boolean; recipient: Recipient }> {
    return this.transport.request<{ success: boolean; recipient: Recipient }>(
      `/recipients/${encodeURIComponent(taxId)}/addresses/${encodeURIComponent(addressId)}/default`,
      { method: 'PATCH' }
    );
  }

  public async bulkDeleteRecipients(taxIds: string[]): Promise<BulkDeleteRecipientsResponse> {
    return this.transport.request<BulkDeleteRecipientsResponse>('/recipients/bulk-delete', {
      method: 'POST',
      body: JSON.stringify({ tax_ids: taxIds })
    });
  }

  public async importRecipients(items: UpsertRecipientRequest[]): Promise<ImportRecipientsBatchResponse> {
    return this.transport.request<ImportRecipientsBatchResponse>('/recipients/import', {
      method: 'POST',
      body: JSON.stringify({ items })
    });
  }

  public async startRecipientImportJob(params: StartRecipientImportJobRequest): Promise<StartRecipientImportJobResponse> {
    return this.transport.request<StartRecipientImportJobResponse>('/recipients/import-jobs', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public async appendRecipientImportChunk(jobId: string, params: AppendRecipientImportChunkRequest): Promise<{ success: boolean; jobId: string; nextChunkIndex: number; status: string }> {
    return this.transport.request<{ success: boolean; jobId: string; nextChunkIndex: number; status: string }>(
      `/recipients/import-jobs/${encodeURIComponent(jobId)}/chunks`,
      { method: 'POST', body: JSON.stringify(params) }
    );
  }

  public async getRecipientImportJob(jobId: string): Promise<RecipientImportJobResponse> {
    return this.transport.request<RecipientImportJobResponse>(`/recipients/import-jobs/${encodeURIComponent(jobId)}`, { method: 'GET' });
  }

  public async dismissRecipientImportJob(jobId: string): Promise<{ success: boolean; dismissed: boolean; jobId: string | null }> {
    return this.transport.request<{ success: boolean; dismissed: boolean; jobId: string | null }>(
      `/recipients/import-jobs/${encodeURIComponent(jobId)}`,
      { method: 'DELETE' }
    );
  }
}
