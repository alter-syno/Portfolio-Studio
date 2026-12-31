import { EnvConfigValidator } from "@/Config/Env";
import {
  type AdminRequestContext,
  RequestSigner,
} from "@/Infrastructure/Security/RequestSigner";

export class RustApiError extends Error {
  public readonly status: number;
  public readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "RustApiError";
    this.status = status;
    this.details = details;
  }
}

export class RustApiClient {
  private readonly baseUrl: string;
  private readonly clientId: string;
  private readonly internalSecret: string;
  private readonly hmacSecret: string;

  constructor() {
    const env = EnvConfigValidator.getServerEnv();
    this.baseUrl = env.RUST_API_BASE_URL.replace(/\/+$/, "");
    this.clientId = env.TRUSTED_CLIENT_ID;
    this.internalSecret = env.INTERNAL_API_SECRET;
    this.hmacSecret = env.INTERNAL_HMAC_SECRET;
  }

  public async request<T>(params: {
    method: "GET" | "POST" | "PUT" | "DELETE";
    path: string;
    body?: unknown;
    adminContext?: AdminRequestContext;
    revalidateSeconds?: number;
  }): Promise<T> {
    const serializedBody =
      params.body !== undefined ? JSON.stringify(params.body) : "";

    const headers = RequestSigner.buildSignedHeaders({
      clientId: this.clientId,
      internalSecret: this.internalSecret,
      hmacSecret: this.hmacSecret,
      method: params.method,
      pathAndQuery: params.path,
      body: serializedBody,
      adminContext: params.adminContext,
    });

    const url = `${this.baseUrl}${params.path}`;
    const res = await fetch(url, {
      method: params.method,
      headers,
      body:
        params.method === "GET" || params.method === "DELETE"
          ? undefined
          : serializedBody,
      cache: params.revalidateSeconds ? "force-cache" : "no-store",
      ...(params.revalidateSeconds
        ? { next: { revalidate: params.revalidateSeconds } }
        : {}),
    });

    const json = (await res.json().catch(() => ({}))) as {
      data?: T;
      error?: string;
      details?: unknown;
    };

    if (!res.ok) {
      throw new RustApiError(
        json.error || `Backend request failed (${res.status})`,
        res.status,
        json.details
      );
    }

    return json.data as T;
  }
}

export function createRustApiClient(): RustApiClient {
  return new RustApiClient();
}
