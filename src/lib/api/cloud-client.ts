/**
 * Browser helper for Phase B Endpoint calls.
 * Feature hooks use this when `isCloudEnabled(feature)` is true.
 */

export class CloudApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "CloudApiError";
    this.status = status;
    this.details = details;
  }
}

export async function cloudFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const json: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const body = json as { error?: string; details?: unknown };
    throw new CloudApiError(body.error ?? `Error ${res.status}`, res.status, body.details);
  }
  const ok = json as { data: T };
  return ok.data;
}
