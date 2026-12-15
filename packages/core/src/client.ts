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
  UpdateConnectionRequest,
  ListConnectionsResponse,
  MerchantConnection,
  DeliverOrderRequest,
  ConsolidateBatchesRequest,
  MerchantProfileResponse,
  UpdateMerchantSettingsRequest
} from './types';
import { VeezSentryReporter } from './telemetry';

export class VeezClient {
  private apiKey: string;
  private baseUrl: string;
  private siteUrl?: string;
  private platform: string;
  private telemetry: VeezSentryReporter;

  constructor(config: VeezClientConfig) {
    if (!config.apiKey) {
      throw new Error("VeezClient: Se requiere apiKey para instanciar el SDK.");
    }
    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl || "https://api.veez.cl/api/v1").replace(/\/$/, "");
    this.siteUrl = config.siteUrl;
    this.platform = config.platform || "api";
    this.telemetry = new VeezSentryReporter({
      enabled: config.enableTelemetry,
      dsn: config.sentryDsn,
      environment: config.isTestMode ? "sandbox" : "production",
    });
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const method = (options.method || "GET").toUpperCase();
    const tx = this.telemetry.startTransaction(`${method} ${endpoint}`, "http.client");
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-API-Key": this.apiKey,
      "X-Platform": this.platform,
      "sentry-trace": tx.sentryTrace,
      ...(this.siteUrl ? { "X-Store-Url": this.siteUrl } : {}),
      ...(options.headers as Record<string, string> || {})
    };

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers
      });
    } catch (networkErr) {
      this.telemetry.captureError(networkErr, { endpoint, method, kind: "network_error" });
      this.telemetry.captureLog("error", `Veez JS SDK network error on ${method} ${endpoint}`, { endpoint, method }, tx.traceId);
      this.telemetry.finishTransaction(tx, "internal_error", { endpoint, method });
      throw networkErr;
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const err = new Error(`[VeezAPI Error ${response.status}]: ${errorData.error?.message || response.statusText}`);
      const errTags = { endpoint, method, http_status: String(response.status) };
      if (response.status >= 500) {
        this.telemetry.captureError(err, errTags);
      }
      this.telemetry.captureLog(response.status >= 500 ? "error" : "warn", err.message, errTags, tx.traceId);
      this.telemetry.finishTransaction(tx, response.status >= 500 ? "internal_error" : "invalid_argument", errTags);
      throw err;
    }

    const okTags = { endpoint, method, http_status: String(response.status) };
    this.telemetry.captureLog("info", `Veez JS SDK ${method} ${endpoint} -> HTTP ${response.status}`, okTags, tx.traceId);
    this.telemetry.finishTransaction(tx, "ok", okTags);

    return response.json() as Promise<T>;
  }

  // --- COTIZACIÓN DE ENVÍOS ---
  public async getShippingQuote(params: QuoteRequest): Promise<QuoteResponse> {
    return this.request<QuoteResponse>('/shipping/quote', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  // --- PEDIDOS ---
  public async createOrder(params: CreateOrderRequest): Promise<OrderResponse> {
    const headers: Record<string, string> = {};
    if (params.idempotency_key) {
      headers['idempotency-key'] = params.idempotency_key;
    }

    return this.request<OrderResponse>('/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify(params)
    });
  }

  public async getOrder(id: string): Promise<OrderResponse> {
    return this.request<OrderResponse>(`/orders/${id}`, {
      method: 'GET'
    });
  }

  public async cancelOrder(id: string, reason?: string): Promise<{ success: boolean; booking_id: string; status: string }> {
    return this.request<{ success: boolean; booking_id: string; status: string }>(`/orders/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    });
  }

  public async deliverOrder(id: string, params: DeliverOrderRequest = {}): Promise<{ success: boolean; [key: string]: unknown }> {
    return this.request<{ success: boolean; [key: string]: unknown }>(`/orders/${id}/deliver`, {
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

  // --- SEGUIMIENTO ---
  public async getTrackingDetails(reference: string): Promise<TrackingDetails> {
    return this.request<TrackingDetails>(`/tracking/${reference}`, {
      method: 'GET'
    });
  }

  // --- PERFIL Y CONFIGURACIÓN DE COMERCIO ---
  public async getMerchantProfile(): Promise<MerchantProfileResponse> {
    return this.request<MerchantProfileResponse>('/merchants/me', {
      method: 'GET'
    });
  }

  public async updateMerchantSettings(params: UpdateMerchantSettingsRequest): Promise<{ success: boolean; message: string; merchant: Record<string, unknown> }> {
    return this.request<{ success: boolean; message: string; merchant: Record<string, unknown> }>('/merchants/settings', {
      method: 'PATCH',
      body: JSON.stringify(params)
    });
  }

  // --- CONEXIONES POR SITIO WEB / HOSTING ---
  public async activateConnection(params: ActivateConnectionRequest): Promise<ActivateConnectionResponse> {
    return this.request<ActivateConnectionResponse>('/merchants/connections/activate', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public async listConnections(): Promise<ListConnectionsResponse> {
    return this.request<ListConnectionsResponse>('/merchants/connections', {
      method: 'GET'
    });
  }

  public async createConnection(params: CreateConnectionRequest): Promise<{ success: boolean; connection: MerchantConnection }> {
    return this.request<{ success: boolean; connection: MerchantConnection }>('/merchants/connections', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  public async updateConnection(connectionId: string, params: UpdateConnectionRequest): Promise<{ success: boolean; connection: MerchantConnection }> {
    return this.request<{ success: boolean; connection: MerchantConnection }>(`/merchants/connections/${connectionId}`, {
      method: 'PATCH',
      body: JSON.stringify(params)
    });
  }

  public async rotateConnectionKey(connectionId: string): Promise<{ success: boolean; connection: MerchantConnection }> {
    return this.request<{ success: boolean; connection: MerchantConnection }>(`/merchants/connections/${connectionId}/rotate-key`, {
      method: 'POST'
    });
  }

  public async deleteConnection(connectionId: string): Promise<{ success: boolean; deleted: boolean; connectionId: string }> {
    return this.request<{ success: boolean; deleted: boolean; connectionId: string }>(`/merchants/connections/${connectionId}`, {
      method: 'DELETE'
    });
  }
}
