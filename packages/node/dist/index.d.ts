import { VeezClient, VeezClientConfig } from '@veez/core';
export * from '@veez/core';
export declare class VeezNodeClient extends VeezClient {
    constructor(apiKeyOrConfig?: string | (Omit<VeezClientConfig, 'apiKey'> & {
        apiKey?: string;
    }));
}
/**
 * Verifica en tiempo constante el header `Authorization: Bearer <secret>` enviado por los webhooks salientes de VeezDelivery.
 */
export declare function verifyWebhookBearer(authorizationHeader: string | undefined, expectedSecret: string): boolean;
/**
 * Verifica una firma HMAC-SHA256 (hex o base64) sobre el cuerpo crudo del webhook en tiempo constante.
 */
export declare function verifyWebhookHmac(rawBody: string | Buffer, signatureHeader: string | undefined, secret: string, encoding?: 'hex' | 'base64'): boolean;
