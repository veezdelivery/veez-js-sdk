export const DEFAULT_JS_SDK_SENTRY_DSN =
  "https://0d95821061f71a9df1663f33a013668a@o4512495924543488.ingest.us.sentry.io/4512498856820736";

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

const SEVERITY_MAP: Record<string, number> = {
  trace: 1,
  debug: 5,
  info: 9,
  warn: 13,
  error: 17,
  fatal: 21,
};

function generateHexId(byteLen = 16): string {
  const bytes = new Array<string>(byteLen);
  for (let i = 0; i < byteLen; i++) {
    bytes[i] = Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, "0");
  }
  return bytes.join("");
}

function parseDsn(dsn: string): { endpoint: string; publicKey: string } | null {
  try {
    const url = new URL(dsn);
    const projectId = url.pathname.replace(/^\/+/, "");
    if (!url.username || !url.host || !projectId) {
      return null;
    }
    return {
      endpoint: `${url.protocol}//${url.host}/api/${projectId}/envelope/`,
      publicKey: url.username,
    };
  } catch {
    return null;
  }
}

function formatAttributes(attrs: Record<string, unknown>): Record<string, { value: unknown; type: string }> {
  const out: Record<string, { value: unknown; type: string }> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (typeof v === "boolean") out[k] = { value: v, type: "boolean" };
    else if (typeof v === "number") out[k] = { value: v, type: Number.isInteger(v) ? "integer" : "double" };
    else out[k] = { value: String(v), type: "string" };
  }
  return out;
}

export class VeezSentryReporter {
  private readonly enabled: boolean;
  private readonly dsn: string;
  private readonly environment: string;
  private readonly release: string;

  constructor(options: TelemetryOptions = {}) {
    this.enabled = Boolean(options.enabled);
    this.dsn = options.dsn || DEFAULT_JS_SDK_SENTRY_DSN;
    this.environment = options.environment || "production";
    this.release = options.release || "@veez/core@1.0.11";
  }

  private sendEnvelope(
    items: Array<{ header: Record<string, unknown>; body: Record<string, unknown> }>,
    eventId?: string,
    traceId?: string
  ): void {
    if (!this.enabled || typeof fetch !== "function") return;
    const parsed = parseDsn(this.dsn);
    if (!parsed) return;

    const envHeader: Record<string, unknown> = {
      dsn: this.dsn,
      sent_at: new Date().toISOString(),
      sdk: { name: "veezdelivery.sdk.js", version: "1.0.11" },
    };
    if (eventId) envHeader.event_id = eventId;
    if (traceId) {
      envHeader.trace = {
        trace_id: traceId,
        public_key: parsed.publicKey,
        release: this.release,
        environment: this.environment,
      };
    }

    const lines = [JSON.stringify(envHeader)];
    for (const item of items) {
      lines.push(JSON.stringify(item.header));
      lines.push(JSON.stringify(item.body));
    }

    fetch(parsed.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-sentry-envelope",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${parsed.publicKey}, sentry_client=veezdelivery-sdk-js/1.0.11`,
      },
      body: lines.join("\n"),
    }).catch(() => {
      // Never break host applications if telemetry network fails
    });
  }

  public startTransaction(name: string, op = "http.client"): TransactionHandle {
    const traceId = generateHexId(16);
    const spanId = generateHexId(8);
    return {
      name,
      op,
      traceId,
      spanId,
      startTs: Date.now() / 1000,
      sentryTrace: `${traceId}-${spanId}-1`,
    };
  }

  public finishTransaction(
    tx: TransactionHandle,
    status = "ok",
    tags: Record<string, string> = {},
    data: Record<string, unknown> = {}
  ): void {
    if (!this.enabled) return;
    const endTs = Date.now() / 1000;
    const durationMs = Math.round(Math.max(0, (endTs - tx.startTs) * 1000) * 100) / 100;
    const eventId = generateHexId(16);
    const runtime = typeof window !== "undefined" ? "browser" : "node";

    const transaction = {
      event_id: eventId,
      type: "transaction",
      transaction: tx.name,
      start_timestamp: tx.startTs,
      timestamp: endTs,
      platform: "javascript",
      environment: this.environment,
      release: this.release,
      sdk: { name: "veezdelivery.sdk.js", version: "1.0.11" },
      contexts: {
        trace: {
          trace_id: tx.traceId,
          span_id: tx.spanId,
          op: tx.op,
          status,
          data,
        },
      },
      spans: [],
      tags: { runtime, ...tags },
      measurements: {
        duration_ms: { value: durationMs, unit: "millisecond" },
      },
    };

    const metricAttrs = formatAttributes({
      "sentry.environment": this.environment,
      "sentry.release": this.release,
      runtime,
      op: tx.op,
      status,
      ...tags,
    });

    this.sendEnvelope(
      [
        { header: { type: "transaction" }, body: transaction },
        {
          header: {
            type: "trace_metric",
            item_count: 2,
            content_type: "application/vnd.sentry.items.trace-metric+json",
          },
          body: {
            items: [
              {
                timestamp: endTs,
                trace_id: tx.traceId,
                span_id: tx.spanId,
                name: "veez.sdk.js.requests",
                type: "counter",
                value: 1,
                attributes: metricAttrs,
              },
              {
                timestamp: endTs,
                trace_id: tx.traceId,
                span_id: tx.spanId,
                name: "veez.sdk.js.duration_ms",
                type: "distribution",
                unit: "millisecond",
                value: durationMs,
                attributes: metricAttrs,
              },
            ],
          },
        },
      ],
      eventId,
      tx.traceId
    );
  }

  public captureLog(
    level: "trace" | "debug" | "info" | "warn" | "error" | "fatal",
    body: string,
    attributes: Record<string, unknown> = {},
    traceId?: string
  ): void {
    if (!this.enabled) return;
    const item: Record<string, unknown> = {
      timestamp: Date.now() / 1000,
      level,
      severity_number: SEVERITY_MAP[level] || 9,
      body,
      attributes: formatAttributes({
        "sentry.environment": this.environment,
        "sentry.release": this.release,
        ...attributes,
      }),
    };
    if (traceId) item.trace_id = traceId;

    this.sendEnvelope([
      {
        header: {
          type: "log",
          item_count: 1,
          content_type: "application/vnd.sentry.items.log+json",
        },
        body: { items: [item] },
      },
    ]);
  }

  public captureError(
    error: unknown,
    tags: Record<string, string> = {},
    extra: Record<string, unknown> = {}
  ): void {
    if (!this.enabled) return;
    const err = error instanceof Error ? error : new Error(String(error));
    const eventId = generateHexId(16);

    const event = {
      event_id: eventId,
      timestamp: new Date().toISOString(),
      platform: "javascript",
      level: "error",
      environment: this.environment,
      release: this.release,
      sdk: { name: "veezdelivery.sdk.js", version: "1.0.11" },
      exception: {
        values: [{ type: err.name || "Error", value: err.message }],
      },
      tags: {
        runtime: typeof window !== "undefined" ? "browser" : "node",
        ...tags,
      },
      extra,
    };

    this.sendEnvelope([{ header: { type: "event" }, body: event }], eventId);
  }
}
