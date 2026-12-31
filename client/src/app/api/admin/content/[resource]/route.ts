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
  return key in RESOURCE_TO_RUST_PATH;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { resource } = await context.params;
  if (!isValidResource(resource)) {
    return NextResponse.json(
      { error: "Unknown portfolio resource" },
      { status: 404 }
    );
  }

  const permResource = RESOURCE_TO_PERMISSION[resource];
  if (!hasAdminPermission(session, permResource, "read")) {
    return NextResponse.json(
      { error: "Insufficient permissions" },
      { status: 403 }
    );
  }

  try {
    const client = createRustApiClient();
    const data = await client.request({
      method: "GET",
      path: RESOURCE_TO_RUST_PATH[resource],
      adminContext: {
        adminId: session.id,
        role: session.role,
        permissions: session.permissions,
      },
    });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Failed to fetch from backend" },
      { status: 502 }
    );
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { resource } = await context.params;
  if (!isValidResource(resource) || resource === "profile") {
    return NextResponse.json(
      { error: "Resource does not support POST" },
      { status: 400 }
    );
  }

  const permResource = RESOURCE_TO_PERMISSION[resource];
  if (!hasAdminPermission(session, permResource, "create")) {
    return NextResponse.json(
      { error: "Insufficient permissions" },
      { status: 403 }
    );
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = RESOURCE_VALIDATORS[resource].safeParse({
    ...rawBody,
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
      method: "POST",
      path: RESOURCE_TO_RUST_PATH[resource],
      body: parsed.data,
      adminContext: {
        adminId: session.id,
        role: session.role,
        permissions: session.permissions,
      },
    });

    await Promise.all([
      adminAuthService.recordAudit(session.id, "CREATE", permResource),
      mongoAuditService.record(session, {
        action: "CREATE",
        resource: permResource,
        summary: `Created item in ${resource}`,
      }),
    ]);
    return NextResponse.json(
      { data, message: "Item created successfully." },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.status }
      );
    }
    return NextResponse.json({ error: "Failed to save item" }, { status: 502 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { resource } = await context.params;
  if (resource !== "profile") {
    return NextResponse.json(
      { error: "PUT requires an item ID for this resource" },
      { status: 400 }
    );
  }

  if (!hasAdminPermission(session, "profile", "update")) {
    return NextResponse.json(
      { error: "Insufficient permissions" },
      { status: 403 }
    );
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = RESOURCE_VALIDATORS.profile.safeParse({
    ...rawBody,
    id: "primary",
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
      path: RESOURCE_TO_RUST_PATH.profile,
      body: parsed.data,
      adminContext: {
        adminId: session.id,
        role: session.role,
        permissions: session.permissions,
      },
    });

    await Promise.all([
      adminAuthService.recordAudit(session.id, "UPDATE", "profile", "primary"),
      mongoAuditService.record(session, {
        action: "UPDATE",
        resource: "profile",
        resourceId: "primary",
        summary: "Updated site profile",
      }),
    ]);
    return NextResponse.json({
      data,
      message: "Profile updated successfully.",
    });
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 502 }
    );
  }
}
