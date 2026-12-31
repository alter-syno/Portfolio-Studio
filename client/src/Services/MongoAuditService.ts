import type { AdminSessionUser } from "@/Auth/NextAuthConfig";
import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";

export interface MongoAuditEntry {
  id: string;
  adminId: string;
  adminUsername: string;
  adminRole: string;
  action: string;
  resource: string;
  resourceId?: string | null;
  summary: string;
  createdAt: string;
}

export class MongoAuditService {
  public async record(
    session: AdminSessionUser,
    params: {
      action: string;
      resource: string;
      resourceId?: string;
      summary: string;
    }
  ): Promise<void> {
    try {
      const client = createRustApiClient();
      await client.request({
        method: "POST",
        path: RUST_API_ROUTES.auditLogs,
        body: {
          adminId: session.id,
          adminUsername: session.username || session.email,
          adminRole: session.role,
          action: params.action,
          resource: params.resource,
          resourceId: params.resourceId ?? null,
          summary: params.summary,
        },
        adminContext: {
          adminId: session.id,
          role: session.role,
          permissions: session.permissions,
        },
      });
    } catch {}
  }

  public async listRecent(
    session: AdminSessionUser
  ): Promise<MongoAuditEntry[]> {
    const client = createRustApiClient();
    return client.request<MongoAuditEntry[]>({
      method: "GET",
      path: RUST_API_ROUTES.auditLogs,
      adminContext: {
        adminId: session.id,
        role: session.role,
        permissions: session.permissions,
      },
    });
  }
}

export const mongoAuditService = new MongoAuditService();
