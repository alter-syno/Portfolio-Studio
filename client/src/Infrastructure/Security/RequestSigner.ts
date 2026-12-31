import crypto from "node:crypto";

export interface AdminRequestContext {
  adminId: string;
  role: string;
  permissions: string[];
}

export interface SignedHeaderInput {
  clientId: string;
  internalSecret: string;
  hmacSecret: string;
  method: string;
  pathAndQuery: string;
  body: string;
  adminContext?: AdminRequestContext;
}

export class RequestSigner {
  public static computeSignature(params: {
    hmacSecret: string;
    method: string;
    pathAndQuery: string;
    timestamp: string;
    nonce: string;
    adminCtx: string;
    body: string;
  }): string {
    const bodyHash = crypto
      .createHash("sha256")
      .update(params.body, "utf8")
      .digest("hex");

    const canonical = [
      params.method.toUpperCase(),
      params.pathAndQuery,
      params.timestamp,
      params.nonce,
      params.adminCtx,
      bodyHash,
    ].join("\n");

    return crypto
      .createHmac("sha256", params.hmacSecret)
      .update(canonical, "utf8")
      .digest("hex");
  }

  public static buildSignedHeaders(
    input: SignedHeaderInput
  ): Record<string, string> {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const nonce = crypto.randomBytes(24).toString("hex");

    let adminCtx = "";
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Client-Id": input.clientId,
      "X-Internal-Secret": input.internalSecret,
      "X-Request-Timestamp": timestamp,
      "X-Request-Nonce": nonce,
    };

    if (input.adminContext) {
      const perms = input.adminContext.permissions.join(",");
      adminCtx = `${input.adminContext.adminId}|${input.adminContext.role}|${perms}`;
      headers["X-Admin-Id"] = input.adminContext.adminId;
      headers["X-Admin-Role"] = input.adminContext.role;
      headers["X-Admin-Permissions"] = perms;
    }

    headers["X-Request-Signature"] = this.computeSignature({
      hmacSecret: input.hmacSecret,
      method: input.method,
      pathAndQuery: input.pathAndQuery,
      timestamp,
      nonce,
      adminCtx,
      body: input.body,
    });

    return headers;
  }
}
