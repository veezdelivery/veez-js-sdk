# `@veez/node`

SDK oficial de **VeezDelivery** para entornos backend Node.js (Express, Fastify, Next.js API Routes, Cloud Functions).

## Instalación

```bash
npm install @veez/node
```

## Variables de entorno soportadas

- `VEEZ_API_KEY` (clave pública global `vz_acc_...` de tu cuenta/organización, o legado `vz_live_...` / `vz_test_...`)
- `VEEZ_API_SECRET` (secret único de la conexión `vz_sec_live_...` o `vz_sec_test_...`; obligatorio con `vz_acc_...`, enviado en `X-API-Secret`)
- `VEEZ_BASE_URL` (opcional, por defecto `https://api.veezdelivery.com/api/v1`)
- `VEEZ_TEST_MODE` (`true` para activar el header `X-Test-Mode: true`)

## Ejemplo

```ts
import { VeezNodeClient, verifyWebhookBearer, verifyWebhookHmac } from '@veez/node';

const veez = new VeezNodeClient();

const profile = await veez.getMerchantProfile();
console.log('Organización:', profile.organization?.orgId, profile.organization?.countryCode);

const order = await veez.createOrder({
  dropoff_address: 'Av. Providencia 1234, Providencia',
  customer_name: 'Camila Soto',
  customer_phone: '+56912345678',
  customer_tax_id: '12.345.678-5',
  save_recipient: true,
  idempotency_key: 'ord-9901'
});

// Verificación de webhook entrante
const validBearer = verifyWebhookBearer(req.headers.authorization, process.env.VEEZ_API_SECRET!);
const validHmac = verifyWebhookHmac(rawBody, req.headers['x-veez-signature'] as string, process.env.VEEZ_API_SECRET!);
```
