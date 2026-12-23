import React, { ReactNode } from 'react';
import { VeezClient, VeezClientConfig } from '@veez/core';
export interface VeezProviderProps extends VeezClientConfig {
    children: ReactNode;
}
export declare const VeezProvider: React.FC<VeezProviderProps>;
export declare const useVeezClient: () => VeezClient;
