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
import { VeezApiError } from './errors';
import { VeezSentryReporter } from './telemetry';

function buildQueryString(params?: Record<string, string | number | boolean | undefined | null>): string {
  if (!params) return '';
  const parts: string[] = [];
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
    }
  }
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

export class VeezClient {
  private apiKey: string;
  private apiSecret?: string;
  private baseUrl: string;
  private siteUrl?: string;
  private platform: string;
  private pluginVersion?: string;
  private isTestMode: boolean;
  private telemetry: VeezSentryReporter;

  constructor(config: VeezClientConfig) {
    if (!config.apiKey) {
      throw new Error('VeezClient: Se requiere apiKey para instanciar el SDK.');
    }
    if (config.apiKey.startsWith('vz_acc_') && !config.apiSecret) {
      throw new Error('VeezClient: Las claves globales vz_acc_... requieren apiSecret (vz_sec_live_... o vz_sec_test_...).');
    }
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
    this.baseUrl = (config.baseUrl || 'https://api.veez.cl/api/v1').replace(/\/$/, '');
    this.siteUrl = config.siteUrl;
    this.platform = config.platform || 'api';
    this.pluginVersion = config.pluginVersion;
    this.isTestMode = Boolean(config.isTestMode);
    this.telemetry = new VeezSentryReporter({
      enabled: config.enableTelemetry,
      dsn: config.sentryDsn,
      environment: this.isTestMode ? 'sandbox' : 'production',
    });
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const method = (options.method || 'GET').toUpperCase();
    const tx = this.telemetry.startTransaction(`${method} ${endpoint}`, 'http.client');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Key': this.apiKey,
      'X-Platform': this.platform,
      'sentry-trace': tx.sentryTrace,
      ...(this.apiSecret ? { 'X-API-Secret': this.apiSecret } : {}),
      ...(this.siteUrl ? { 'X-Store-Url': this.siteUrl } : {}),
      ...(this.pluginVersion ? { 'X-Plugin-Version': this.pluginVersion } : {}),
      ...(this.isTestMode ? { 'X-Test-Mode': 'true' } : {}),
      ...(options.headers as Record<string, string> || {})
    };

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${endpoint}`, { ...options, headers });
    } catch (networkErr) {
      this.telemetry.captureError(networkErr, { endpoint, method, kind: 'network_error' });
      this.telemetry.captureLog('error', `Veez JS SDK network error on ${method} ${endpoint}`, { endpoint, method }, tx.traceId);
      this.telemetry.finishTransaction(tx, 'internal_error', { endpoint, method });
      throw networkErr;
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({} as Record<string, any>));
      const errObj = errorData?.error && typeof errorData.error === 'object' ? errorData.error : null;
      const errMessage = errObj?.message || (typeof errorData?.error === 'string' ? errorData.error : response.statusText);
      const errCode = errObj?.code || `HTTP_${response.status}`;
      const requestId = response.headers?.get ? response.headers.get('x-request-id') : null;
      const err = new VeezApiError(`[VeezAPI Error ${response.status}]: ${errMessage}`, {
        status: response.status,
        code: errCode,
        details: errObj?.details ?? null,
        requestId
      });
      const errTags = { endpoint, method, http_status: String(response.status), error_code: errCode };
      if (response.status >= 500) this.telemetry.captureError(err, errTags);
      this.telemetry.captureLog(response.status >= 500 ? 'error' : 'warn', err.message, errTags, tx.traceId);
      this.telemetry.finishTransaction(tx, response.status >= 500 ? 'internal_error' : 'invalid_argument', errTags);
      throw err;
    }

    const okTags = { endpoint, method, http_status: String(response.status) };
    this.telemetry.captureLog('info', `Veez JS SDK ${method} ${endpoint} -> HTTP ${response.status}`, okTags, tx.traceId);
    this.telemetry.finishTransaction(tx, 'ok', okTags);
    return response.json() as Promise<T>;
  }

  // --- COTIZACIÓN Y ENVÍOS ---
  public async getShippingQuote(params: QuoteRequest): Promise<QuoteResponse> {
    return this.request<QuoteResponse>('/shipping/quote', { method: 'POST', body: JSON.stringify(params) });
  }

  public async createOrder(params: CreateOrderRequest): Promise<OrderResponse> {
    const headers: Record<string, string> = {};
    if (params.idempotency_key) headers['idempotency-key'] = params.idempotency_key;
    return this.request<OrderResponse>('/orders', { method: 'POST', headers, body: JSON.stringify(params) });
  }

  public async getOrder(id: string): Promise<OrderResponse> {
    return this.request<OrderResponse>(`/orders/${encodeURIComponent(id)}`, { method: 'GET' });
  }

  public async cancelOrder(id: string, reason?: string): Promise<{ success: boolean; booking_id: string; status: string }> {
    return this.request<{ success: boolean; booking_id: string; status: string }>(`/orders/${encodeURIComponent(id)}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    });
  }

  public async deliverOrder(id: string, params: DeliverOrderRequest = {}): Promise<{ success: boolean; [key: string]: unknown }> {
    return this.request<{ success: boolean; [key: string]: unknown }>(`/orders/${encodeURIComponent(id)}/deliver`, {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public async consolidateBatches(params: ConsolidateBatchesRequest): Promise<{ success: boolean; [key: string]: unknown }> {
    return this.request<{ success: boolean; [key: string]: unknown }>('/orders/consolidate', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public async getTrackingDetails(reference: string): Promise<TrackingDetails> {
    return this.request<TrackingDetails>(`/tracking/${encodeURIComponent(reference)}`, { method: 'GET' });
  }

  // --- ORGANIZACIÓN, BODEGAS Y VEHÍCULOS MULTI-PAÍS ---
  public async getMerchantProfile(): Promise<MerchantProfileResponse> {
    return this.request<MerchantProfileResponse>('/merchants/me', { method: 'GET' });
  }

  public async listOrganizations(): Promise<ListOrganizationsResponse> {
    return this.request<ListOrganizationsResponse>('/merchants/organizations', { method: 'GET' });
  }

  public async listWarehouses(): Promise<ListWarehousesResponse> {
    return this.request<ListWarehousesResponse>('/merchants/warehouses', { method: 'GET' });
  }

  public async listCarTypes(): Promise<ListCarTypesResponse> {
    return this.request<ListCarTypesResponse>('/merchants/cartypes', { method: 'GET' });
  }

  public async updateMerchantSettings(params: UpdateMerchantSettingsRequest): Promise<{ success: boolean; message: string; merchant: Record<string, unknown> }> {
    return this.request<{ success: boolean; message: string; merchant: Record<string, unknown> }>('/merchants/settings', {
      method: 'PATCH',
      body: JSON.stringify(params)
    });
  }

  // --- CONEXIONES POR SITIO WEB / HOSTING ---
  public async activateConnection(params: ActivateConnectionRequest): Promise<ActivateConnectionResponse> {
    return this.request<ActivateConnectionResponse>('/merchants/connections/activate', { method: 'POST', body: JSON.stringify(params) });
  }

  public async listConnections(): Promise<ListConnectionsResponse> {
    return this.request<ListConnectionsResponse>('/merchants/connections', { method: 'GET' });
  }

  public async createConnection(params: CreateConnectionRequest): Promise<CreateConnectionResponse> {
    return this.request<CreateConnectionResponse>('/merchants/connections', { method: 'POST', body: JSON.stringify(params) });
  }

  public async updateConnection(connectionId: string, params: UpdateConnectionRequest): Promise<{ success: boolean; connection: MerchantConnection }> {
    return this.request<{ success: boolean; connection: MerchantConnection }>(`/merchants/connections/${encodeURIComponent(connectionId)}`, {
      method: 'PATCH',
      body: JSON.stringify(params)
    });
  }

  public async rotateConnectionKey(connectionId: string): Promise<RotateConnectionKeyResponse> {
    return this.request<RotateConnectionKeyResponse>(`/merchants/connections/${encodeURIComponent(connectionId)}/rotate-key`, { method: 'POST' });
  }

  public async deleteConnection(connectionId: string): Promise<{ success: boolean; deleted: boolean; connectionId: string }> {
    return this.request<{ success: boolean; deleted: boolean; connectionId: string }>(`/merchants/connections/${encodeURIComponent(connectionId)}`, { method: 'DELETE' });
  }

  // --- MIS DESTINATARIOS (RECIPIENTS) ---
  public async listRecipients(params?: ListRecipientsParams): Promise<RecipientsListResponse> {
    const qs = buildQueryString(params as Record<string, string | number | boolean | undefined>);
    return this.request<RecipientsListResponse>(`/recipients${qs}`, { method: 'GET' });
  }

  public async getRecipient(taxId: string): Promise<{ success: boolean; recipient: Recipient }> {
    return this.request<{ success: boolean; recipient: Recipient }>(`/recipients/${encodeURIComponent(taxId)}`, { method: 'GET' });
  }

  public async upsertRecipient(params: UpsertRecipientRequest): Promise<{ success: boolean; recipient: Recipient }> {
    return this.request<{ success: boolean; recipient: Recipient }>('/recipients', { method: 'POST', body: JSON.stringify(params) });
  }

  public async updateRecipient(taxId: string, params: UpdateRecipientRequest): Promise<{ success: boolean; recipient: Recipient }> {
    return this.request<{ success: boolean; recipient: Recipient }>(`/recipients/${encodeURIComponent(taxId)}`, {
      method: 'PUT',
      body: JSON.stringify(params)
    });
  }

  public async deleteRecipient(taxId: string): Promise<{ success: boolean; deleted: boolean; id: string }> {
    return this.request<{ success: boolean; deleted: boolean; id: string }>(`/recipients/${encodeURIComponent(taxId)}`, { method: 'DELETE' });
  }

  public async deleteRecipientAddress(taxId: string, addressId: string): Promise<{ success: boolean; recipient: Recipient }> {
    return this.request<{ success: boolean; recipient: Recipient }>(
      `/recipients/${encodeURIComponent(taxId)}/addresses/${encodeURIComponent(addressId)}`,
      { method: 'DELETE' }
    );
  }

  public async setDefaultRecipientAddress(taxId: string, addressId: string): Promise<{ success: boolean; recipient: Recipient }> {
    return this.request<{ success: boolean; recipient: Recipient }>(
      `/recipients/${encodeURIComponent(taxId)}/addresses/${encodeURIComponent(addressId)}/default`,
      { method: 'PATCH' }
    );
  }

  public async bulkDeleteRecipients(taxIds: string[]): Promise<BulkDeleteRecipientsResponse> {
    return this.request<BulkDeleteRecipientsResponse>('/recipients/bulk-delete', {
      method: 'POST',
      body: JSON.stringify({ tax_ids: taxIds })
    });
  }

  public async importRecipients(items: UpsertRecipientRequest[]): Promise<ImportRecipientsBatchResponse> {
    return this.request<ImportRecipientsBatchResponse>('/recipients/import', {
      method: 'POST',
      body: JSON.stringify({ items })
    });
  }

  public async startRecipientImportJob(params: StartRecipientImportJobRequest): Promise<StartRecipientImportJobResponse> {
    return this.request<StartRecipientImportJobResponse>('/recipients/import-jobs', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public async appendRecipientImportChunk(jobId: string, params: AppendRecipientImportChunkRequest): Promise<{ success: boolean; jobId: string; nextChunkIndex: number; status: string }> {
    return this.request<{ success: boolean; jobId: string; nextChunkIndex: number; status: string }>(
      `/recipients/import-jobs/${encodeURIComponent(jobId)}/chunks`,
      { method: 'POST', body: JSON.stringify(params) }
    );
  }

  public async getRecipientImportJob(jobId: string): Promise<RecipientImportJobResponse> {
    return this.request<RecipientImportJobResponse>(`/recipients/import-jobs/${encodeURIComponent(jobId)}`, { method: 'GET' });
  }

  public async dismissRecipientImportJob(jobId: string): Promise<{ success: boolean; dismissed: boolean; jobId: string | null }> {
    return this.request<{ success: boolean; dismissed: boolean; jobId: string | null }>(
      `/recipients/import-jobs/${encodeURIComponent(jobId)}`,
      { method: 'DELETE' }
    );
  }
}
