"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VeezClient = void 0;
const errors_1 = require("./errors");
const telemetry_1 = require("./telemetry");
function buildQueryString(params) {
    if (!params)
        return '';
    const parts = [];
    for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') {
            parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
        }
    }
    return parts.length > 0 ? `?${parts.join('&')}` : '';
}
class VeezClient {
    constructor(config) {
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
        this.telemetry = new telemetry_1.VeezSentryReporter({
            enabled: config.enableTelemetry,
            dsn: config.sentryDsn,
            environment: this.isTestMode ? 'sandbox' : 'production',
        });
    }
    async request(endpoint, options = {}) {
        const method = (options.method || 'GET').toUpperCase();
        const tx = this.telemetry.startTransaction(`${method} ${endpoint}`, 'http.client');
        const headers = {
            'Content-Type': 'application/json',
            'X-API-Key': this.apiKey,
            'X-Platform': this.platform,
            'sentry-trace': tx.sentryTrace,
            ...(this.apiSecret ? { 'X-API-Secret': this.apiSecret } : {}),
            ...(this.siteUrl ? { 'X-Store-Url': this.siteUrl } : {}),
            ...(this.pluginVersion ? { 'X-Plugin-Version': this.pluginVersion } : {}),
            ...(this.isTestMode ? { 'X-Test-Mode': 'true' } : {}),
            ...(options.headers || {})
        };
        let response;
        try {
            response = await fetch(`${this.baseUrl}${endpoint}`, { ...options, headers });
        }
        catch (networkErr) {
            this.telemetry.captureError(networkErr, { endpoint, method, kind: 'network_error' });
            this.telemetry.captureLog('error', `Veez JS SDK network error on ${method} ${endpoint}`, { endpoint, method }, tx.traceId);
            this.telemetry.finishTransaction(tx, 'internal_error', { endpoint, method });
            throw networkErr;
        }
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errObj = errorData?.error && typeof errorData.error === 'object' ? errorData.error : null;
            const errMessage = errObj?.message || (typeof errorData?.error === 'string' ? errorData.error : response.statusText);
            const errCode = errObj?.code || `HTTP_${response.status}`;
            const requestId = response.headers?.get ? response.headers.get('x-request-id') : null;
            const err = new errors_1.VeezApiError(`[VeezAPI Error ${response.status}]: ${errMessage}`, {
                status: response.status,
                code: errCode,
                details: errObj?.details ?? null,
                requestId
            });
            const errTags = { endpoint, method, http_status: String(response.status), error_code: errCode };
            if (response.status >= 500)
                this.telemetry.captureError(err, errTags);
            this.telemetry.captureLog(response.status >= 500 ? 'error' : 'warn', err.message, errTags, tx.traceId);
            this.telemetry.finishTransaction(tx, response.status >= 500 ? 'internal_error' : 'invalid_argument', errTags);
            throw err;
        }
        const okTags = { endpoint, method, http_status: String(response.status) };
        this.telemetry.captureLog('info', `Veez JS SDK ${method} ${endpoint} -> HTTP ${response.status}`, okTags, tx.traceId);
        this.telemetry.finishTransaction(tx, 'ok', okTags);
        return response.json();
    }
    // --- COTIZACIÓN Y ENVÍOS ---
    async getShippingQuote(params) {
        return this.request('/shipping/quote', { method: 'POST', body: JSON.stringify(params) });
    }
    async createOrder(params) {
        const headers = {};
        if (params.idempotency_key)
            headers['idempotency-key'] = params.idempotency_key;
        return this.request('/orders', { method: 'POST', headers, body: JSON.stringify(params) });
    }
    async getOrder(id) {
        return this.request(`/orders/${encodeURIComponent(id)}`, { method: 'GET' });
    }
    async cancelOrder(id, reason) {
        return this.request(`/orders/${encodeURIComponent(id)}/cancel`, {
            method: 'POST',
            body: JSON.stringify({ reason })
        });
    }
    async deliverOrder(id, params = {}) {
        return this.request(`/orders/${encodeURIComponent(id)}/deliver`, {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    async consolidateBatches(params) {
        return this.request('/orders/consolidate', {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    async getTrackingDetails(reference) {
        return this.request(`/tracking/${encodeURIComponent(reference)}`, { method: 'GET' });
    }
    // --- ORGANIZACIÓN, BODEGAS Y VEHÍCULOS MULTI-PAÍS ---
    async getMerchantProfile() {
        return this.request('/merchants/me', { method: 'GET' });
    }
    async listOrganizations() {
        return this.request('/merchants/organizations', { method: 'GET' });
    }
    async listWarehouses() {
        return this.request('/merchants/warehouses', { method: 'GET' });
    }
    async listCarTypes() {
        return this.request('/merchants/cartypes', { method: 'GET' });
    }
    async updateMerchantSettings(params) {
        return this.request('/merchants/settings', {
            method: 'PATCH',
            body: JSON.stringify(params)
        });
    }
    // --- CONEXIONES POR SITIO WEB / HOSTING ---
    async activateConnection(params) {
        return this.request('/merchants/connections/activate', { method: 'POST', body: JSON.stringify(params) });
    }
    async listConnections() {
        return this.request('/merchants/connections', { method: 'GET' });
    }
    async createConnection(params) {
        return this.request('/merchants/connections', { method: 'POST', body: JSON.stringify(params) });
    }
    async updateConnection(connectionId, params) {
        return this.request(`/merchants/connections/${encodeURIComponent(connectionId)}`, {
            method: 'PATCH',
            body: JSON.stringify(params)
        });
    }
    async rotateConnectionKey(connectionId) {
        return this.request(`/merchants/connections/${encodeURIComponent(connectionId)}/rotate-key`, { method: 'POST' });
    }
    async deleteConnection(connectionId) {
        return this.request(`/merchants/connections/${encodeURIComponent(connectionId)}`, { method: 'DELETE' });
    }
    // --- MIS DESTINATARIOS (RECIPIENTS) ---
    async listRecipients(params) {
        const qs = buildQueryString(params);
        return this.request(`/recipients${qs}`, { method: 'GET' });
    }
    async getRecipient(taxId) {
        return this.request(`/recipients/${encodeURIComponent(taxId)}`, { method: 'GET' });
    }
    async upsertRecipient(params) {
        return this.request('/recipients', { method: 'POST', body: JSON.stringify(params) });
    }
    async updateRecipient(taxId, params) {
        return this.request(`/recipients/${encodeURIComponent(taxId)}`, {
            method: 'PUT',
            body: JSON.stringify(params)
        });
    }
    async deleteRecipient(taxId) {
        return this.request(`/recipients/${encodeURIComponent(taxId)}`, { method: 'DELETE' });
    }
    async deleteRecipientAddress(taxId, addressId) {
        return this.request(`/recipients/${encodeURIComponent(taxId)}/addresses/${encodeURIComponent(addressId)}`, { method: 'DELETE' });
    }
    async setDefaultRecipientAddress(taxId, addressId) {
        return this.request(`/recipients/${encodeURIComponent(taxId)}/addresses/${encodeURIComponent(addressId)}/default`, { method: 'PATCH' });
    }
    async bulkDeleteRecipients(taxIds) {
        return this.request('/recipients/bulk-delete', {
            method: 'POST',
            body: JSON.stringify({ tax_ids: taxIds })
        });
    }
    async importRecipients(items) {
        return this.request('/recipients/import', {
            method: 'POST',
            body: JSON.stringify({ items })
        });
    }
    async startRecipientImportJob(params) {
        return this.request('/recipients/import-jobs', {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    async appendRecipientImportChunk(jobId, params) {
        return this.request(`/recipients/import-jobs/${encodeURIComponent(jobId)}/chunks`, { method: 'POST', body: JSON.stringify(params) });
    }
    async getRecipientImportJob(jobId) {
        return this.request(`/recipients/import-jobs/${encodeURIComponent(jobId)}`, { method: 'GET' });
    }
    async dismissRecipientImportJob(jobId) {
        return this.request(`/recipients/import-jobs/${encodeURIComponent(jobId)}`, { method: 'DELETE' });
    }
}
exports.VeezClient = VeezClient;
