# `@veez/react`

SDK oficial de **VeezDelivery** para React y React Native con `VeezProvider` memoizado y hooks para cotización, rastreo en tiempo real, organización multi-país y Mis destinatarios.

## Instalación

```bash
npm install @veez/react
```

## Uso

```tsx
import {
  VeezProvider,
  useShippingQuote,
  useDeliveryTracking,
  useRecipients,
  useMerchantOrganization
} from '@veez/react';

export function App() {
  return (
    <VeezProvider
      apiKey="vz_acc_tu_clave_global"
      apiSecret="vz_sec_live_tu_secret_conexion"
      siteUrl="https://mitienda.com"
    >
      <CheckoutWidget />
    </VeezProvider>
  );
}

function CheckoutWidget() {
  const { organization, warehouses, countryCode } = useMerchantOrganization();
  const { getQuote, data: quote } = useShippingQuote();
  const { lookupRecipient } = useRecipients();
  const { data: tracking } = useDeliveryTracking('VZ-883920', 10000);
  // ...
}
```
