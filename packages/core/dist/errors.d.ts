export interface VeezApiErrorDetails {
    status: number;
    code: string;
    details?: Record<string, unknown> | null;
    requestId?: string | null;
}
export declare class VeezApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly details?: Record<string, unknown> | null;
    readonly requestId?: string | null;
    constructor(message: string, meta: VeezApiErrorDetails);
}
