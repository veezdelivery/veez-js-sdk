"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VeezNodeClient = void 0;
exports.verifyWebhookBearer = verifyWebhookBearer;
const core_1 = require("@veez/core");
__exportStar(require("@veez/core"), exports);
class VeezNodeClient extends core_1.VeezClient {
    constructor(apiKeyOrConfig) {
        const configObj = typeof apiKeyOrConfig === 'string'
            ? { apiKey: apiKeyOrConfig }
            : (apiKeyOrConfig || {});
        const key = configObj.apiKey || process.env.VEEZ_API_KEY || process.env.VEEZ_SECRET_KEY;
        if (!key) {
            throw new Error("VeezNodeClient: No se proporcionó API Key ni se encontró 'VEEZ_API_KEY' en las variables de entorno de Node.js.");
        }
        super({
            ...configObj,
            apiKey: key,
        });
    }
}
exports.VeezNodeClient = VeezNodeClient;
/**
 * Verifica el header `Authorization: Bearer <secret>` enviado por los webhooks salientes de VeezDelivery.
 */
function verifyWebhookBearer(authorizationHeader, expectedSecret) {
    if (!authorizationHeader || !expectedSecret)
        return false;
    const match = authorizationHeader.match(/^Bearer\s+(.+)$/i);
    if (!match)
        return false;
    const token = match[1].trim();
    if (token.length !== expectedSecret.length)
        return false;
    let diff = 0;
    for (let i = 0; i < token.length; i += 1) {
        diff |= token.charCodeAt(i) ^ expectedSecret.charCodeAt(i);
    }
    return diff === 0;
}
