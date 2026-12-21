<p align="center">
  <a href="https://veez.cl">
    <img src="https://firebasestorage.googleapis.com/v0/b/veezdelivery.firebasestorage.app/o/veez-icon-for-light-background-client.png?alt=media&token=bc6717fc-122c-49f0-a4b4-bbf17d99ced3" alt="VeezDelivery Logo" width="180" />
  </a>
</p>

<h1 align="center">@veez/node</h1>

<p align="center">
  <b>SDK optimizado para servidores Node.js (Express, Next.js, NestJS) de VeezDelivery</b><br>
  <i>La plataforma multi-país de logística express, entregas en el mismo día y última milla</i>
</p>

<p align="center">
  <a href="https://veez.cl">Sitio Web Oficial (veez.cl)</a> •
  <a href="https://docs.veez.cl">Documentación de API (docs.veez.cl)</a>
</p>

---

## Instalación

```bash
npm install @veez/node @veez/core
# o con yarn / pnpm / bun
yarn add @veez/node @veez/core
```

---

## Uso Rápido en Node.js / Next.js / Express

```typescript
import { VeezNodeClient, verifyWebhookBearer, WebhookStatusPayload } from '@veez/node';

// Inicialización automática desde process.env.VEEZ_API_KEY o VEEZ_SECRET_KEY:
const veez = new VeezNodeClient();

// O pasando configuración personalizada:
// const veez = new VeezNodeClient({ apiKey: 'pk_live_xxxx', siteUrl: 'https://tutienda.cl' });

// 1. Cotizar un envío express desde el servidor
export async function POST() {
  const quote = await veez.getShippingQuote({
    origin: { address: 'Av. Providencia 1234, Santiago, Chile' },
    destination: { address: 'Av. Apoquindo 4500, Las Condes, Chile' },
    total_weight_kg: 2.5,
  });

  return Response.json(quote);
}

// 2. Crear pedido de delivery
export async function createOrderHandler() {
  return veez.createOrder({
    pickup_address: 'Av. Providencia 1234, Santiago, Chile',
    dropoff_address: 'Av. Apoquindo 4500, Las Condes, Chile',
    customer_name: 'María González',
    customer_phone: '+56987654321',
    ecommerce_order_id: 'ORD-2045',
    idempotency_key: 'ord-2045-v1',
  });
}

// 3. Verificar webhook saliente de VeezDelivery
export function handleWebhook(req: Request, payload: WebhookStatusPayload) {
  const authHeader = req.headers.get('authorization') || undefined;
  if (!verifyWebhookBearer(authHeader, process.env.VEEZ_API_SECRET!)) {
    throw new Error('Webhook no autorizado');
  }
  console.log(payload.booking_id, payload.internal_status, payload.failure_reason_code);
}
```
