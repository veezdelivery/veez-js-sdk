"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VeezClient = void 0;
const httpTransport_1 = require("./httpTransport");
class VeezClient {
    constructor(config) {
        this.transport = new httpTransport_1.VeezHttpTransport(config);
    }
    // --- COTIZACIÓN Y ENVÍOS ---
    async getShippingQuote(params) {
        return this.transport.request('/shipping/quote', { method: 'POST', body: JSON.stringify(params) });
    }
    async createOrder(params) {
        const headers = {};
        if (params.idempotency_key)
            headers['idempotency-key'] = params.idempotency_key;
        return this.transport.request('/orders', { method: 'POST', headers, body: JSON.stringify(params) });
    }
    async getOrder(id) {
        return this.transport.request(`/orders/${encodeURIComponent(id)}`, { method: 'GET' });
    }
    async cancelOrder(id, reason) {
        return this.transport.request(`/orders/${encodeURIComponent(id)}/cancel`, {
            method: 'POST',
            body: JSON.stringify({ reason })
        });
    }
    async deliverOrder(id, params = {}) {
        return this.transport.request(`/orders/${encodeURIComponent(id)}/deliver`, {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    async consolidateBatches(params) {
        return this.transport.request('/orders/consolidate', {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    async getTrackingDetails(reference) {
        return this.transport.request(`/tracking/${encodeURIComponent(reference)}`, { method: 'GET' });
    }
    // --- ORGANIZACIÓN, BODEGAS Y VEHÍCULOS MULTI-PAÍS ---
    async getMerchantProfile() {
        return this.transport.request('/merchants/me', { method: 'GET' });
    }
    async listOrganizations() {
        return this.transport.request('/merchants/organizations', { method: 'GET' });
    }
    async listWarehouses() {
        return this.transport.request('/merchants/warehouses', { method: 'GET' });
    }
    async listCarTypes() {
        return this.transport.request('/merchants/cartypes', { method: 'GET' });
    }
    async updateMerchantSettings(params) {
        return this.transport.request('/merchants/settings', {
            method: 'PATCH',
            body: JSON.stringify(params)
        });
    }
    // --- CONEXIONES POR SITIO WEB / HOSTING ---
    async activateConnection(params) {
        return this.transport.request('/merchants/connections/activate', { method: 'POST', body: JSON.stringify(params) });
    }
    async listConnections() {
        return this.transport.request('/merchants/connections', { method: 'GET' });
    }
    async createConnection(params) {
        return this.transport.request('/merchants/connections', { method: 'POST', body: JSON.stringify(params) });
    }
    async updateConnection(connectionId, params) {
        return this.transport.request(`/merchants/connections/${encodeURIComponent(connectionId)}`, {
            method: 'PATCH',
            body: JSON.stringify(params)
        });
    }
    async rotateConnectionKey(connectionId) {
        return this.transport.request(`/merchants/connections/${encodeURIComponent(connectionId)}/rotate-key`, { method: 'POST' });
    }
    async deleteConnection(connectionId) {
        return this.transport.request(`/merchants/connections/${encodeURIComponent(connectionId)}`, { method: 'DELETE' });
    }
    // --- MIS DESTINATARIOS (RECIPIENTS) ---
    async listRecipients(params) {
        const qs = (0, httpTransport_1.buildQueryString)(params);
        return this.transport.request(`/recipients${qs}`, { method: 'GET' });
    }
    async getRecipient(taxId) {
        return this.transport.request(`/recipients/${encodeURIComponent(taxId)}`, { method: 'GET' });
    }
    async upsertRecipient(params) {
        return this.transport.request('/recipients', { method: 'POST', body: JSON.stringify(params) });
    }
    async updateRecipient(taxId, params) {
        return this.transport.request(`/recipients/${encodeURIComponent(taxId)}`, {
            method: 'PUT',
            body: JSON.stringify(params)
        });
    }
    async deleteRecipient(taxId) {
        return this.transport.request(`/recipients/${encodeURIComponent(taxId)}`, { method: 'DELETE' });
    }
    async deleteRecipientAddress(taxId, addressId) {
        return this.transport.request(`/recipients/${encodeURIComponent(taxId)}/addresses/${encodeURIComponent(addressId)}`, { method: 'DELETE' });
    }
    async setDefaultRecipientAddress(taxId, addressId) {
        return this.transport.request(`/recipients/${encodeURIComponent(taxId)}/addresses/${encodeURIComponent(addressId)}/default`, { method: 'PATCH' });
    }
    async bulkDeleteRecipients(taxIds) {
        return this.transport.request('/recipients/bulk-delete', {
            method: 'POST',
            body: JSON.stringify({ tax_ids: taxIds })
        });
    }
    async importRecipients(items) {
        return this.transport.request('/recipients/import', {
            method: 'POST',
            body: JSON.stringify({ items })
        });
    }
    async startRecipientImportJob(params) {
        return this.transport.request('/recipients/import-jobs', {
            method: 'POST',
            body: JSON.stringify(params)
        });
    }
    async appendRecipientImportChunk(jobId, params) {
        return this.transport.request(`/recipients/import-jobs/${encodeURIComponent(jobId)}/chunks`, { method: 'POST', body: JSON.stringify(params) });
    }
    async getRecipientImportJob(jobId) {
        return this.transport.request(`/recipients/import-jobs/${encodeURIComponent(jobId)}`, { method: 'GET' });
    }
    async dismissRecipientImportJob(jobId) {
        return this.transport.request(`/recipients/import-jobs/${encodeURIComponent(jobId)}`, { method: 'DELETE' });
    }
}
exports.VeezClient = VeezClient;
