export interface VeezApiErrorDetails {
  status: number;
  code: string;
  details?: Record<string, unknown> | null;
  requestId?: string | null;
}

export class VeezApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown> | null;
  public readonly requestId?: string | null;

  constructor(message: string, meta: VeezApiErrorDetails) {
    super(message);
    this.name = 'VeezApiError';
    this.status = meta.status;
    this.code = meta.code || 'API_ERROR';
    this.details = meta.details ?? null;
    this.requestId = meta.requestId ?? null;
    Object.setPrototypeOf(this, VeezApiError.prototype);
  }
}
