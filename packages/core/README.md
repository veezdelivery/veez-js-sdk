<p align="center">
  <a href="https://veez.cl">
    <img src="https://firebasestorage.googleapis.com/v0/b/veezdelivery.firebasestorage.app/o/veez-icon-for-light-background-client.png?alt=media&token=bc6717fc-122c-49f0-a4b4-bbf17d99ced3" alt="VeezDelivery Logo" width="180" />
  </a>
</p>

<h1 align="center">@veez/core</h1>

<p align="center">
  <b>SDK Core en TypeScript/JavaScript para la API REST v1 de VeezDelivery</b><br>
  <i>La plataforma multi-país de logística express, entregas en el mismo día y última milla</i>
</p>

<p align="center">
  <a href="https://veez.cl">Sitio Web Oficial (veez.cl)</a> •
  <a href="https://docs.veez.cl">Documentación de API (docs.veez.cl)</a>
</p>

---

## Instalación

```bash
npm install @veez/core
# o con yarn / pnpm / bun
yarn add @veez/core
```

---

## Uso Rápido

```typescript
import { VeezClient, normalizeBookingStatus } from '@veez/core';

const veez = new VeezClient({
  apiKey: 'TU_API_KEY_AQUI',
  siteUrl: 'https://tutienda.cl', // opcional para tracking multi-conexión
});

// 1. Cotizar un envío express
const quote = await veez.getShippingQuote({
  origin: {
    address: 'Av. Providencia 1234, Santiago, Chile',
    lat: -33.4262,
    lng: -70.6121,
  },
  destination: {
    address: 'Av. Apoquindo 4500, Las Condes, Chile',
    lat: -33.4115,
    lng: -70.5781,
  },
  total_weight_kg: 2.5,
});

const bestRate = quote.rates.find((r) => r.recommended) || quote.rates[0];
console.log(`Tarifa: ${bestRate?.cost_formatted} - Tiempo estimado: ${bestRate?.estimated_minutes} mins`);

// 2. Crear un pedido de delivery
const order = await veez.createOrder({
  pickup_address: 'Av. Providencia 1234, Santiago, Chile',
  pickup_coords: { lat: -33.4262, lng: -70.6121 },
  dropoff_address: 'Av. Apoquindo 4500, Las Condes, Chile',
  dropoff_coords: { lat: -33.4115, lng: -70.5781 },
  customer_name: 'Juan Pérez',
  customer_phone: '+56912345678',
  ecommerce_order_id: 'ORD-1001',
  idempotency_key: 'ord-1001-v1',
});

console.log('Pedido creado:', order.booking_id, order.tracking_url);

// 3. Consultar seguimiento y normalizar estado
const tracking = await veez.getTrackingDetails(order.reference || order.booking_id);
console.log('Estado canónico:', normalizeBookingStatus(tracking.status));
```

---

## Estados Canónicos (`CanonicalBookingStatus`)

`PAYMENT_PENDING`, `SCHEDULED`, `NEW`, `ACCEPTED`, `ARRIVED`, `PICKED_UP`, `STARTED`, `REACHED`, `COMPLETE`, `RETURNING_TO_SENDER`, `RETURNED_TO_SENDER`, `FAILED_DELIVERY`, `RESCHEDULED`, `CANCELLED`.
