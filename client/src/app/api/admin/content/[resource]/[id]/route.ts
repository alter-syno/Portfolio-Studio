import { NextResponse } from "next/server";
import { getAdminSession, hasAdminPermission } from "@/Auth/NextAuthConfig";
import {
  createRustApiClient,
  RustApiError,
} from "@/Infrastructure/Http/RustApiClient";
import {
  type PortfolioResourceKey,
  RESOURCE_TO_PERMISSION,
  RESOURCE_TO_RUST_PATH,
} from "@/Infrastructure/Routes/RouteRegistry";
import { adminAuthService } from "@/Services/AdminAuthService";
import { mongoAuditService } from "@/Services/MongoAuditService";
import { RESOURCE_VALIDATORS } from "@/Validators/PortfolioValidator";

function isValidResource(key: string): key is PortfolioResourceKey {
  return key in RESOURCE_TO_RUST_PATH && key !== "profile";
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { resource, id } = await context.params;
  if (!isValidResource(resource)) {
    return NextResponse.json(
      { error: "Unknown portfolio resource" },
      { status: 404 }
    );
  }

  const permResource = RESOURCE_TO_PERMISSION[resource];
  if (!hasAdminPermission(session, permResource, "update")) {
    return NextResponse.json(
      { error: "Insufficient permissions" },
      { status: 403 }
    );
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = RESOURCE_VALIDATORS[resource].safeParse({
    ...rawBody,
    id,
    profileId: "primary",
    ownerAdminId: session.id,
    updatedAt: new Date().toISOString(),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 422 }
    );
  }

  try {
    const client = createRustApiClient();
    const data = await client.request({
      method: "PUT",
      path: `${RESOURCE_TO_RUST_PATH[resource]}/${encodeURIComponent(id)}`,
      body: parsed.data,
      adminContext: {
        adminId: session.id,
        role: session.role,
        permissions: session.permissions,
      },
    });

    await Promise.all([
      adminAuthService.recordAudit(session.id, "UPDATE", permResource, id),
      mongoAuditService.record(session, {
        action: "UPDATE",
        resource: permResource,
        resourceId: id,
        summary: `Updated item in ${resource}`,
      }),
    ]);
    return NextResponse.json({ data, message: "Item updated successfully." });
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Failed to update item" },
      { status: 502 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { resource, id } = await context.params;
  if (!isValidResource(resource)) {
    return NextResponse.json(
      { error: "Unknown portfolio resource" },
      { status: 404 }
    );
  }

  const permResource = RESOURCE_TO_PERMISSION[resource];
  if (!hasAdminPermission(session, permResource, "delete")) {
    return NextResponse.json(
      { error: "Insufficient permissions" },
      { status: 403 }
    );
  }

  try {
    const client = createRustApiClient();
    const data = await client.request({
      method: "DELETE",
      path: `${RESOURCE_TO_RUST_PATH[resource]}/${encodeURIComponent(id)}`,
      adminContext: {
        adminId: session.id,
        role: session.role,
        permissions: session.permissions,
      },
    });

    await Promise.all([
      adminAuthService.recordAudit(session.id, "DELETE", permResource, id),
      mongoAuditService.record(session, {
        action: "DELETE",
        resource: permResource,
        resourceId: id,
        summary: `Deleted item from ${resource}`,
      }),
    ]);
    return NextResponse.json({ data, message: "Item deleted successfully." });
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Failed to delete item" },
      { status: 502 }
    );
  }
}
