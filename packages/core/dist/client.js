"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VeezClient = void 0;
const telemetry_1 = require("./telemetry");
class VeezClient {
    constructor(config) {
        if (!config.apiKey) {
            throw new Error("VeezClient: Se requiere apiKey para instanciar el SDK.");
        }
        this.apiKey = config.apiKey;
        this.baseUrl = (config.baseUrl || "https://api.veez.cl/api/v1").replace(/\/$/, "");
        this.siteUrl = config.siteUrl;
        this.platform = config.platform || "api";
        this.telemetry = new telemetry_1.VeezSentryReporter({
            enabled: config.enableTelemetry,
            dsn: config.sentryDsn,
            environment: config.isTestMode ? "sandbox" : "production",
        });
    }
    async request(endpoint, options = {}) {
        const method = (options.method || "GET").toUpperCase();
        const tx = this.telemetry.startTransaction(`${method} ${endpoint}`, "http.client");
        const headers = {
            "Content-Type": "application/json",
            "X-API-Key": this.apiKey,
            "X-Platform": this.platform,
            "sentry-trace": tx.sentryTrace,
            ...(this.siteUrl ? { "X-Store-Url": this.siteUrl } : {}),
            ...(options.headers || {})
        };
        let response;
        try {
            response = await fetch(`${this.baseUrl}${endpoint}`, {
                ...options,
                headers
            });
        }
        catch (networkErr) {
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
        return response.json();
    }
    // --- COTIZACIÓN DE ENVÍOS ---
    async getShippingQuote(params) {
        return this.request('/shipping/quote', {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    // --- PEDIDOS ---
    async createOrder(params) {
        const headers = {};
        if (params.idempotency_key) {
            headers['idempotency-key'] = params.idempotency_key;
        }
        return this.request('/orders', {
            method: 'POST',
            headers,
            body: JSON.stringify(params)
        });
    }
    async getOrder(id) {
        return this.request(`/orders/${id}`, {
            method: 'GET'
        });
    }
    async cancelOrder(id, reason) {
        return this.request(`/orders/${id}/cancel`, {
            method: 'POST',
            body: JSON.stringify({ reason })
        });
    }
    async deliverOrder(id, params = {}) {
        return this.request(`/orders/${id}/deliver`, {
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
    // --- SEGUIMIENTO ---
    async getTrackingDetails(reference) {
        return this.request(`/tracking/${reference}`, {
            method: 'GET'
        });
    }
    // --- PERFIL Y CONFIGURACIÓN DE COMERCIO ---
    async getMerchantProfile() {
        return this.request('/merchants/me', {
            method: 'GET'
        });
    }
    async updateMerchantSettings(params) {
        return this.request('/merchants/settings', {
            method: 'PATCH',
            body: JSON.stringify(params)
        });
    }
    // --- CONEXIONES POR SITIO WEB / HOSTING ---
    async activateConnection(params) {
        return this.request('/merchants/connections/activate', {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    async listConnections() {
        return this.request('/merchants/connections', {
            method: 'GET'
        });
    }
    async createConnection(params) {
        return this.request('/merchants/connections', {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    async updateConnection(connectionId, params) {
        return this.request(`/merchants/connections/${connectionId}`, {
            method: 'PATCH',
            body: JSON.stringify(params)
        });
    }
    async rotateConnectionKey(connectionId) {
        return this.request(`/merchants/connections/${connectionId}/rotate-key`, {
            method: 'POST'
        });
    }
    async deleteConnection(connectionId) {
        return this.request(`/merchants/connections/${connectionId}`, {
            method: 'DELETE'
        });
    }
}
exports.VeezClient = VeezClient;
