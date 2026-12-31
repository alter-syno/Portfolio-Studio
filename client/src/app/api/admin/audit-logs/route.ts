import { NextResponse } from "next/server";
import { getAdminSession, hasAdminPermission } from "@/Auth/NextAuthConfig";
import { mongoAuditService } from "@/Services/MongoAuditService";
import { prisma } from "@/Infrastructure/Database/PrismaClientSingleton";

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
      { error: "Only Owners can view activity logs" },
      { status: 403 }
    );
  }

  try {
    const data = await mongoAuditService.listRecent(session);
    return NextResponse.json({ data, source: "mongodb" });
  } catch {
    try {
      const rows = await prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
          adminUser: {
            select: { username: true, role: { select: { name: true } } },
          },
        },
      });
      const mapped = rows.map((row) => ({
        id: row.id,
        adminId: row.adminUserId,
        adminUsername: row.adminUser.username,
        adminRole: row.adminUser.role.name,
        action: row.action,
        resource: row.resource,
        resourceId: row.resourceId,
        summary: `${row.action} on ${row.resource}`,
        createdAt: row.createdAt.toISOString(),
      }));
      return NextResponse.json({ data: mapped, source: "fallback" });
    } catch {
      return NextResponse.json({ data: [], source: "empty" });
    }
  }
}
