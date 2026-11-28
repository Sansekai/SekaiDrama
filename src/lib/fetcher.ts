import { decryptData, createRequestSignature, type EncryptedEnvelope } from "@/lib/crypto";

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = "ApiError";
  }
}

function resolvePathWithQuery(url: string): string {
  if (url.startsWith("/")) {
    return url.split("#")[0];
  }
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

function unwrapPayload<T>(json: any): T {
  if (json && json.v === 2 && typeof json.p === "string") {
    return decryptData<T>(json as EncryptedEnvelope);
  }
  if (json && json.data && typeof json.data === "string") {
    return decryptData<T>(json.data);
  }
  return json as T;
}

export async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const pathWithQuery = resolvePathWithQuery(url);
  const { ts, nonce, sig } = createRequestSignature(pathWithQuery);

  const headers = new Headers(options?.headers);
  headers.set("X-SD-TS", ts);
  headers.set("X-SD-Nonce", nonce);
  headers.set("X-SD-Sig", sig);
  headers.set("X-Requested-With", "XMLHttpRequest");

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorData: any;
    try {
      const rawErr = await response.json();
      errorData = unwrapPayload<any>(rawErr);
    } catch {
      errorData = { message: response.statusText };
    }

    throw new ApiError(
      errorData?.error || errorData?.message || "An error occurred",
      response.status,
      errorData
    );
  }

  const json = await response.json();
  return unwrapPayload<T>(json);
}
