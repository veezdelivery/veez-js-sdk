"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VeezApiError = void 0;
class VeezApiError extends Error {
    constructor(message, meta) {
        super(message);
        this.name = 'VeezApiError';
        this.status = meta.status;
        this.code = meta.code || 'API_ERROR';
        this.details = meta.details ?? null;
        this.requestId = meta.requestId ?? null;
        Object.setPrototypeOf(this, VeezApiError.prototype);
    }
}
exports.VeezApiError = VeezApiError;
