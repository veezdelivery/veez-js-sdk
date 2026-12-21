export declare const DEFAULT_JS_SDK_SENTRY_DSN = "https://0d95821061f71a9df1663f33a013668a@o4512495924543488.ingest.us.sentry.io/4512498856820736";
export interface TelemetryOptions {
    enabled?: boolean;
    dsn?: string;
    environment?: string;
    release?: string;
}
export interface TransactionHandle {
    name: string;
    op: string;
    traceId: string;
    spanId: string;
    startTs: number;
    sentryTrace: string;
}
export declare class VeezSentryReporter {
    private readonly enabled;
    private readonly dsn;
    private readonly environment;
    private readonly release;
    constructor(options?: TelemetryOptions);
    private sendEnvelope;
    startTransaction(name: string, op?: string): TransactionHandle;
    finishTransaction(tx: TransactionHandle, status?: string, tags?: Record<string, string>, data?: Record<string, unknown>): void;
    captureLog(level: "trace" | "debug" | "info" | "warn" | "error" | "fatal", body: string, attributes?: Record<string, unknown>, traceId?: string): void;
    captureError(error: unknown, tags?: Record<string, string>, extra?: Record<string, unknown>): void;
}
