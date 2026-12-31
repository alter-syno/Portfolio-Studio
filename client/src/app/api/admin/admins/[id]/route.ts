import { NextResponse } from "next/server";
import { getAdminSession, hasAdminPermission } from "@/Auth/NextAuthConfig";
import { adminAuthService } from "@/Services/AdminAuthService";
import { mongoAuditService } from "@/Services/MongoAuditService";
import { UpdateAdminSchema } from "@/Validators/AuthValidator";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }
  if (!hasAdminPermission(session, "admins", "update")) {
    return NextResponse.json(
      { error: "Only Super Admins can edit admin accounts" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const rawBody = await req.json().catch(() => null);
  const parsed = UpdateAdminSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 422 }
    );
  }

  try {
    const updated = await adminAuthService.updateAdmin(
      session.id,
      id,
      parsed.data
    );
    await mongoAuditService.record(session, {
      action: "UPDATE",
      resource: "team",
      resourceId: id,
      summary: `Updated team member @${updated.username} (${updated.role.name})`,
    });
    return NextResponse.json({
      data: updated,
      message: `Team member "${updated.name}" updated.`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update admin" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }
  if (!hasAdminPermission(session, "admins", "delete")) {
    return NextResponse.json(
      { error: "Only Super Admins can delete admin accounts" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  try {
    await adminAuthService.deleteAdmin(session.id, id);
    await mongoAuditService.record(session, {
      action: "DELETE",
      resource: "team",
      resourceId: id,
      summary: `Removed team member (${id})`,
    });
    return NextResponse.json({ message: "Team member removed." });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete admin" },
      { status: 400 }
    );
  }
}
