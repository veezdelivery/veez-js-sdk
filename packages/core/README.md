# `@veez/core`

SDK oficial en TypeScript de **VeezDelivery** compatible con **API REST v1.4**, operación **multi-país / multi-región**, **Organizaciones** (`merchants/{orgId}`) y **Mis destinatarios** (`recipients`).

## Instalación

```bash
npm install @veez/core
```

## Uso rápido

```ts
import { VeezClient, VeezApiError, BOOKING_STATUSES, isTerminalBookingStatus } from '@veez/core';

const client = new VeezClient({
  apiKey: 'vz_acc_tu_clave_global',
  apiSecret: 'vz_sec_live_tu_secret_conexion', // obligatorio con claves globales vz_acc_... (usa vz_sec_test_... para Sandbox)
  siteUrl: 'https://mitienda.com',
  isTestMode: false
});

// 1. Perfil de organización, país, moneda, bodegas y flota habilitada para el país
const profile = await client.getMerchantProfile();
const { organizations } = await client.listOrganizations();
const { warehouses } = await client.listWarehouses();
const { cartypes } = await client.listCarTypes();

// 2. Cotizar envío (resuelve país, cobertura, clases de envío y moneda automáticamente desde tu organización)
const quote = await client.getShippingQuote({
  warehouse_id: warehouses[0]?.id,
  destination: 'Av. Providencia 1234, Providencia',
  total_weight_kg: 1.5,
  shipping_classes: ['fragil']
});

// 3. Crear envío con documento obligatorio del destinatario según country_rules (`checksumAlgorithm`)
const order = await client.createOrder({
  warehouse_id: warehouses[0]?.id,
  dropoff_address: 'Av. Providencia 1234, Providencia',
  customer_name: 'Camila Soto',
  customer_phone: '+56912345678',
  customer_tax_id: '12.345.678-5',
  payment_mode: 'wallet',
  save_recipient: true,
  total_pieces: 2,
  idempotency_key: 'order-10045'
});

// 4. Administrar Mis destinatarios (paginación, direcciones, importación y borrado masivo)
const page1 = await client.listRecipients({ q: 'Camila', page: 1, pageSize: 25 });
await client.upsertRecipient({
  tax_id: '12.345.678-5',
  full_name: 'Camila Soto',
  phone: '+56912345678',
  addresses: [{ label: 'Oficina', address: 'Av. Apoquindo 4500, Las Condes', isDefault: true }]
});
```

## Manejo estructurado de errores (`VeezApiError`)

```ts
try {
  await client.createOrder({ dropoff_address: 'Calle 123' });
} catch (err) {
  if (err instanceof VeezApiError) {
    console.error(err.status, err.code, err.requestId, err.details);
  }
}
```
