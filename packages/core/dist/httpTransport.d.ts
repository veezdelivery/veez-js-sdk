import { VeezClientConfig } from './types';
export declare function buildQueryString(params?: Record<string, string | number | boolean | undefined | null>): string;
export declare class VeezHttpTransport {
    private readonly apiKey;
    private readonly apiSecret?;
    private readonly baseUrl;
    private readonly siteUrl?;
    private readonly platform;
    private readonly pluginVersion?;
    private readonly isTestMode;
    private readonly telemetry;
    constructor(config: VeezClientConfig);
    request<T>(endpoint: string, options?: RequestInit): Promise<T>;
}
