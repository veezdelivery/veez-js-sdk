import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { VeezClient, VeezClientConfig } from '@veez/core';

export interface VeezProviderProps extends VeezClientConfig {
  children: ReactNode;
}

const VeezContext = createContext<VeezClient | null>(null);

export const VeezProvider: React.FC<VeezProviderProps> = ({
  apiKey,
  apiSecret,
  baseUrl,
  siteUrl,
  platform,
  pluginVersion,
  isTestMode,
  enableTelemetry,
  sentryDsn,
  children,
}) => {
  const client = useMemo(
    () =>
      new VeezClient({
        apiKey,
        apiSecret,
        baseUrl,
        siteUrl,
        platform,
        pluginVersion,
        isTestMode,
        enableTelemetry,
        sentryDsn,
      }),
    [apiKey, apiSecret, baseUrl, siteUrl, platform, pluginVersion, isTestMode, enableTelemetry, sentryDsn]
  );

  return (
    <VeezContext.Provider value={client}>
      {children}
    </VeezContext.Provider>
  );
};

export const useVeezClient = (): VeezClient => {
  const context = useContext(VeezContext);
  if (!context) {
    throw new Error('useVeezClient debe usarse dentro de un VeezProvider');
  }
  return context;
};
