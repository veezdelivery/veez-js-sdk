<p align="center">
  <a href="https://veez.cl">
    <img src="https://firebasestorage.googleapis.com/v0/b/veezdelivery.firebasestorage.app/o/veez-icon-for-light-background-client.png?alt=media&token=bc6717fc-122c-49f0-a4b4-bbf17d99ced3" alt="VeezDelivery Logo" width="180" />
  </a>
</p>

<h1 align="center">@veez/react</h1>

<p align="center">
  <b>SDK React & React Native para VeezDelivery con Provider y Hooks listos para usar</b><br>
  <i>La plataforma multi-país de logística express, entregas en el mismo día y última milla</i>
</p>

<p align="center">
  <a href="https://veez.cl">Sitio Web Oficial (veez.cl)</a> •
  <a href="https://docs.veez.cl">Documentación de API (docs.veez.cl)</a>
</p>

---

## Instalación

```bash
npm install @veez/react @veez/core
# o con yarn / pnpm / bun
yarn add @veez/react @veez/core
```

---

## Uso Rápido

### 1. Configurar el Provider en la raíz de tu aplicación

```tsx
import React from 'react';
import { VeezProvider } from '@veez/react';

export default function App() {
  return (
    <VeezProvider apiKey="TU_PUBLIC_API_KEY">
      <MainApp />
    </VeezProvider>
  );
}
```

### 2. Hook de Seguimiento en Tiempo Real (`useDeliveryTracking`)

```tsx
import React from 'react';
import { useDeliveryTracking, normalizeBookingStatus } from '@veez/react';

function TrackingWidget({ reference }: { reference: string }) {
  const { data, loading, error } = useDeliveryTracking(reference, 10000);

  if (loading && !data) return <p>Cargando información del envío...</p>;
  if (error) return <p>Error: {error.message}</p>;
  if (!data) return null;

  return (
    <div>
      <p>Estado: {normalizeBookingStatus(data.status)}</p>
      {data.driver && <p>Repartidor: {data.driver.name}</p>}
    </div>
  );
}
```

### 3. Hook de Cotización (`useShippingQuote`)

```tsx
import React from 'react';
import { useShippingQuote } from '@veez/react';

function QuoteButton() {
  const { getQuote, data, loading } = useShippingQuote();

  const onQuote = () =>
    getQuote({
      destination: { address: 'Av. Apoquindo 4500, Las Condes, Chile' },
      total_weight_kg: 1.5,
    });

  return (
    <button onClick={onQuote} disabled={loading}>
      {loading ? 'Cotizando...' : `Cotizar (${data?.rates?.[0]?.cost_formatted || '-'})`}
    </button>
  );
}
```
