declare const process: { env: Record<string, string | undefined> };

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

    super({
      ...configObj,
      apiKey: key,
    });
  }
}

/**
 * Verifica el header `Authorization: Bearer <secret>` enviado por los webhooks salientes de VeezDelivery.
 */
export function verifyWebhookBearer(authorizationHeader: string | undefined, expectedSecret: string): boolean {
  if (!authorizationHeader || !expectedSecret) return false;
  const match = authorizationHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const token = match[1].trim();
  if (token.length !== expectedSecret.length) return false;

  let diff = 0;
  for (let i = 0; i < token.length; i += 1) {
    diff |= token.charCodeAt(i) ^ expectedSecret.charCodeAt(i);
  }
  return diff === 0;
}
