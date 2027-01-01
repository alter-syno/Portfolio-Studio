import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

interface SeedRoleConfig {
  name: string;
  description: string;
  isSystem: boolean;
  grantAll: boolean;
  excludeResources: string[];
  allowedActions: string[];
}

interface AuthSeedJson {
  defaultPortrait: string;
  resources: string[];
  actions: string[];
  roles: SeedRoleConfig[];
}

export class SupabaseAuthSeeder {
  private readonly prisma: PrismaClient;
  private readonly seedData: AuthSeedJson;

  constructor(prismaClient?: PrismaClient) {
    this.prisma = prismaClient ?? new PrismaClient();
    const jsonPath = path.resolve(
      process.cwd(),
      "prisma",
      "Seeds",
      "AuthSeedData.json"
    );
    this.seedData = JSON.parse(
      fs.readFileSync(jsonPath, "utf8")
    ) as AuthSeedJson;
  }

  public async verifyConnection(): Promise<void> {
    await this.prisma.$queryRaw`SELECT 1`;
    console.log("[Seed] Supabase PostgreSQL connection verified.");
  }

  public async seedRolesAndPermissions(): Promise<string> {
    const permInputs = this.seedData.resources.flatMap((resource) =>
      this.seedData.actions.map((action) => ({
        resource,
        action,
        description: `Can ${action} ${resource.replace("_", " ")}`,
      }))
    );

    await this.prisma.permission.createMany({
      data: permInputs,
      skipDuplicates: true,
    });

    const allPermissions = await this.prisma.permission.findMany();
    const roleIdByName: Record<string, string> = {};

    for (const roleCfg of this.seedData.roles) {
      const role = await this.prisma.role.upsert({
        where: { name: roleCfg.name },
        update: {
          description: roleCfg.description,
          isSystem: roleCfg.isSystem,
        },
        create: {
          name: roleCfg.name,
          description: roleCfg.description,
          isSystem: roleCfg.isSystem,
        },
      });
      roleIdByName[roleCfg.name] = role.id;
    }

    const rolePermRows: { roleId: string; permissionId: string }[] = [];
    for (const roleCfg of this.seedData.roles) {
      const roleId = roleIdByName[roleCfg.name];
      for (const perm of allPermissions) {
        if (roleCfg.grantAll) {
          rolePermRows.push({ roleId, permissionId: perm.id });
          continue;
        }
        const excluded = roleCfg.excludeResources.includes(perm.resource);
        const actionAllowed = roleCfg.allowedActions.includes(perm.action);
        if (!excluded && actionAllowed) {
          rolePermRows.push({ roleId, permissionId: perm.id });
        }
      }
    }

    await this.prisma.rolePermission.createMany({
      data: rolePermRows,
      skipDuplicates: true,
    });

    console.log(
      `[Seed] Seeded ${this.seedData.roles.length} roles, ${allPermissions.length} permissions, and ${rolePermRows.length} role-permission links.`
    );
    return roleIdByName["SUPER_ADMIN"];
  }

  public async seedInitialSuperAdmin(superAdminRoleId: string): Promise<void> {
    const email = (process.env.SEED_ADMIN_EMAIL ?? "contact@jhonladines.top")
      .trim()
      .toLowerCase();
    const username = (process.env.SEED_ADMIN_USERNAME ?? "jhon")
      .trim()
      .toLowerCase();
    const name = (process.env.SEED_ADMIN_NAME ?? "Jhon Ladines").trim();
    const rawPassword = process.env.SEED_ADMIN_PASSWORD;

    if (!rawPassword || rawPassword.length < 12) {
      throw new Error(
        "SEED_ADMIN_PASSWORD must be set in client/.env with at least 12 characters."
      );
    }

    const passwordHash = await bcrypt.hash(rawPassword, 12);
    const existing = await this.prisma.adminUser.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existing) {
      await this.prisma.adminUser.update({
        where: { id: existing.id },
        data: {
          email,
          name,
          roleId: superAdminRoleId,
          isActive: true,
          profilePhoto: existing.profilePhoto ?? this.seedData.defaultPortrait,
        },
      });
      console.log(
        `[Seed] Verified existing Super Admin (${username} / ${email}).`
      );
      return;
    }

    const created = await this.prisma.adminUser.create({
      data: {
        username,
        email,
        name,
        passwordHash,
        profilePhoto: this.seedData.defaultPortrait,
        roleId: superAdminRoleId,
        isActive: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        adminUserId: created.id,
        action: "SEED_SUPER_ADMIN",
        resource: "admins",
        resourceId: created.id,
        metadata: { username, email },
      },
    });

    console.log(`[Seed] Created initial Super Admin (${username} / ${email}).`);
  }

  public async applySupabaseRls(): Promise<void> {
    const sqlPath = path.resolve(
      process.cwd(),
      "prisma",
      "sql",
      "SupabaseRls.sql"
    );
    if (!fs.existsSync(sqlPath)) {
      throw new Error("Missing prisma/sql/SupabaseRls.sql");
    }
    const rawSql = fs.readFileSync(sqlPath, "utf8");
    const statements = rawSql
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith("--"));

    for (const statement of statements) {
      await this.prisma.$executeRawUnsafe(statement);
    }
    console.log(`[Seed] Applied ${statements.length} Supabase RLS statements.`);
  }

  public async run(): Promise<void> {
    try {
      await this.verifyConnection();
      const superAdminRoleId = await this.seedRolesAndPermissions();
      await this.seedInitialSuperAdmin(superAdminRoleId);
      await this.applySupabaseRls();
    } finally {
      await this.prisma.$disconnect();
    }
  }
}

if (import.meta.main) {
  new SupabaseAuthSeeder().run().catch((err: unknown) => {
    console.error("[Seed] Failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
