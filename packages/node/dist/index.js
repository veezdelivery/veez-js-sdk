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
exports.verifyWebhookHmac = verifyWebhookHmac;
const crypto_1 = require("crypto");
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
        const envTestMode = process.env.VEEZ_TEST_MODE === 'true' || process.env.VEEZ_TEST_MODE === '1';
        super({
            ...configObj,
            apiKey: key,
            apiSecret: configObj.apiSecret ?? process.env.VEEZ_API_SECRET,
            baseUrl: configObj.baseUrl ?? process.env.VEEZ_BASE_URL,
            isTestMode: configObj.isTestMode ?? envTestMode,
        });
    }
}
exports.VeezNodeClient = VeezNodeClient;
/**
 * Verifica en tiempo constante el header `Authorization: Bearer <secret>` enviado por los webhooks salientes de VeezDelivery.
 */
function verifyWebhookBearer(authorizationHeader, expectedSecret) {
    if (!authorizationHeader || !expectedSecret)
        return false;
    const match = authorizationHeader.match(/^Bearer\s+(.+)$/i);
    if (!match)
        return false;
    const tokenBuf = Buffer.from(match[1].trim(), 'utf8');
    const expectedBuf = Buffer.from(expectedSecret, 'utf8');
    if (tokenBuf.length !== expectedBuf.length)
        return false;
    return (0, crypto_1.timingSafeEqual)(tokenBuf, expectedBuf);
}
/**
 * Verifica una firma HMAC-SHA256 (hex o base64) sobre el cuerpo crudo del webhook en tiempo constante.
 */
function verifyWebhookHmac(rawBody, signatureHeader, secret, encoding = 'hex') {
    if (!signatureHeader || !secret)
        return false;
    const provided = signatureHeader.trim().replace(/^sha256=/i, '');
    const expected = (0, crypto_1.createHmac)('sha256', secret).update(rawBody).digest(encoding);
    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length)
        return false;
    return (0, crypto_1.timingSafeEqual)(a, b);
}
