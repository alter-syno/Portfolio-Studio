import { NextResponse } from "next/server";
import { getAdminSession, hasAdminPermission } from "@/Auth/NextAuthConfig";
import { adminAuthService } from "@/Services/AdminAuthService";
import { mongoAuditService } from "@/Services/MongoAuditService";
import { brevoEmailService } from "@/Infrastructure/Email/BrevoEmailService";
import { CreateAdminSchema } from "@/Validators/AuthValidator";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }
  if (!hasAdminPermission(session, "admins", "read")) {
    return NextResponse.json(
      { error: "Only Super Admins can view admin accounts" },
      { status: 403 }
    );
  }

  try {
    const data = await adminAuthService.listAdminsAndRoles();
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not reach the database right now. Please try Refresh in a moment.",
      },
      { status: 503 }
    );
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }
  if (!hasAdminPermission(session, "admins", "create")) {
    return NextResponse.json(
      { error: "Only Super Admins can add admin accounts" },
      { status: 403 }
    );
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = CreateAdminSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 422 }
    );
  }

  try {
    const created = await adminAuthService.createAdmin(session.id, parsed.data);

    const [emailResult] = await Promise.all([
      brevoEmailService.sendAdminWelcomeEmail({
        toEmail: created.email,
        toName: created.name,
        username: created.username,
        roleName: created.role.name,
        invitedByName: session.name || session.username,
      }),
      mongoAuditService.record(session, {
        action: "CREATE",
        resource: "team",
        resourceId: created.id,
        summary: `Added team member @${created.username} (${created.role.name})`,
      }),
    ]);

    return NextResponse.json(
      {
        data: created,
        emailSent: emailResult.sent,
        message: emailResult.sent
          ? `Team member "${created.name}" added and invitation email sent.`
          : `Team member "${created.name}" added (email skipped: ${emailResult.reason ?? "not configured"}).`,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create admin" },
      { status: 400 }
    );
  }
}
