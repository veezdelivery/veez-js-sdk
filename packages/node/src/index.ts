import { createHmac, timingSafeEqual } from 'crypto';
import { VeezClient, VeezClientConfig } from '@veez/core';

export * from '@veez/core';

export class VeezNodeClient extends VeezClient {
  constructor(apiKeyOrConfig?: string | (Omit<VeezClientConfig, 'apiKey'> & { apiKey?: string })) {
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

/**
 * Verifica en tiempo constante el header `Authorization: Bearer <secret>` enviado por los webhooks salientes de VeezDelivery.
 */
export function verifyWebhookBearer(authorizationHeader: string | undefined, expectedSecret: string): boolean {
  if (!authorizationHeader || !expectedSecret) return false;
  const match = authorizationHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const tokenBuf = Buffer.from(match[1].trim(), 'utf8');
  const expectedBuf = Buffer.from(expectedSecret, 'utf8');
  if (tokenBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(tokenBuf, expectedBuf);
}

/**
 * Verifica una firma HMAC-SHA256 (hex o base64) sobre el cuerpo crudo del webhook en tiempo constante.
 */
export function verifyWebhookHmac(
  rawBody: string | Buffer,
  signatureHeader: string | undefined,
  secret: string,
  encoding: 'hex' | 'base64' = 'hex'
): boolean {
  if (!signatureHeader || !secret) return false;
  const provided = signatureHeader.trim().replace(/^sha256=/i, '');
  const expected = createHmac('sha256', secret).update(rawBody).digest(encoding);
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
