import { VeezClientConfig } from './types';
import { VeezApiError } from './errors';
import { VeezSentryReporter } from './telemetry';

export function buildQueryString(params?: Record<string, string | number | boolean | undefined | null>): string {
  if (!params) return '';
  const parts: string[] = [];
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
    }
  }
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

export class VeezHttpTransport {
  private readonly apiKey: string;
  private readonly apiSecret?: string;
  private readonly baseUrl: string;
  private readonly siteUrl?: string;
  private readonly platform: string;
  private readonly pluginVersion?: string;
  private readonly isTestMode: boolean;
  private readonly telemetry: VeezSentryReporter;

  constructor(config: VeezClientConfig) {
    if (!config.apiKey) {
      throw new Error('VeezClient: Se requiere apiKey para instanciar el SDK.');
    }
    if (config.apiKey.startsWith('vz_acc_') && !config.apiSecret) {
      throw new Error('VeezClient: Las claves globales vz_acc_... requieren apiSecret (vz_sec_live_... o vz_sec_test_...).');
    }
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
    this.baseUrl = (config.baseUrl || 'https://api.veezdelivery.com/api/v1').replace(/\/$/, '');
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

  public async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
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
}
