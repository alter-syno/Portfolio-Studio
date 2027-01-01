import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/Infrastructure/Database/PrismaClientSingleton";
import type {
  CreateAdminInput,
  UpdateAdminInput,
} from "@/Validators/AuthValidator";
import {
  ADMIN_PUBLIC_SELECT,
  ADMIN_ROLE_PERMISSIONS_INCLUDE,
  assertProtectedAdminChange,
  type AuthenticatedAdmin,
  buildAdminUpdatePayload,
  isSeededPrimaryAdmin,
  mapAuthenticatedAdmin,
  withDbRetry,
} from "@/Services/AdminAuthHelpers";

export type { AuthenticatedAdmin };

export class AdminAuthService {
  public async authenticateCredentials(
    identifier: string,
    password: string
  ): Promise<AuthenticatedAdmin | null> {
    const normalized = identifier.trim().toLowerCase();
    const admin = await withDbRetry(() =>
      prisma.adminUser.findFirst({
        where: { OR: [{ email: normalized }, { username: normalized }] },
        include: ADMIN_ROLE_PERMISSIONS_INCLUDE,
      })
    );

    if (!admin || !admin.isActive || !admin.passwordHash) return null;

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) return null;

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    return mapAuthenticatedAdmin(admin);
  }

  public async authenticateOAuthAdmin(params: {
    provider: "google" | "github";
    email: string;
    providerAccountId: string;
    image?: string | null;
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
  }): Promise<AuthenticatedAdmin | null> {
    const normalizedEmail = params.email.trim().toLowerCase();
    const admin = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
      include: ADMIN_ROLE_PERMISSIONS_INCLUDE,
    });

    if (!admin || !admin.isActive) return null;

    await prisma.account.upsert({
      where: {
        provider_providerAccountId: {
          provider: params.provider,
          providerAccountId: params.providerAccountId,
        },
      },
      update: {
        accessToken: params.accessToken,
        refreshToken: params.refreshToken,
        expiresAt: params.expiresAt,
      },
      create: {
        adminUserId: admin.id,
        type: "oauth",
        provider: params.provider,
        providerAccountId: params.providerAccountId,
        accessToken: params.accessToken,
        refreshToken: params.refreshToken,
        expiresAt: params.expiresAt,
      },
    });

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: {
        lastLoginAt: new Date(),
        profilePhoto: admin.profilePhoto ?? params.image ?? null,
      },
    });

    return mapAuthenticatedAdmin(admin, params.image);
  }

  public async getAdminById(id: string): Promise<AuthenticatedAdmin | null> {
    const admin = await prisma.adminUser.findUnique({
      where: { id },
      include: ADMIN_ROLE_PERMISSIONS_INCLUDE,
    });
    if (!admin || !admin.isActive) return null;
    return mapAuthenticatedAdmin(admin);
  }

  public async listAdminsAndRoles() {
    const [admins, roles] = await withDbRetry(() =>
      Promise.all([
        prisma.adminUser.findMany({
          orderBy: { createdAt: "asc" },
          select: {
            ...ADMIN_PUBLIC_SELECT,
            createdById: true,
            lastLoginAt: true,
            createdAt: true,
          },
        }),
        prisma.role.findMany({
          orderBy: { name: "asc" },
          include: { permissions: { include: { permission: true } } },
        }),
      ])
    );

    return {
      admins: admins.map(({ createdById, ...rest }) => ({
        ...rest,
        isSeededPrimary: isSeededPrimaryAdmin({ ...rest, createdById }),
      })),
      roles: roles.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        isSystem: r.isSystem,
        permissions: r.permissions.map(
          (p) => `${p.permission.resource}:${p.permission.action}`
        ),
      })),
    };
  }

  public async createAdmin(actorId: string, input: CreateAdminInput) {
    const existingUsername = await prisma.adminUser.findUnique({
      where: { username: input.username },
    });
    if (existingUsername) {
      throw new Error("That username is already taken. Please choose another.");
    }
    const existingEmail = await prisma.adminUser.findUnique({
      where: { email: input.email },
    });
    if (existingEmail) {
      throw new Error("That email address is already registered.");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const created = await prisma.adminUser.create({
      data: {
        username: input.username,
        name: input.name,
        email: input.email,
        passwordHash,
        roleId: input.roleId,
        profilePhoto: input.profilePhoto || null,
        isActive: input.isActive,
        createdById: actorId,
      },
      select: { ...ADMIN_PUBLIC_SELECT, createdAt: true },
    });

    await this.recordAudit(actorId, "CREATE", "admins", created.id, {
      username: created.username,
      role: created.role.name,
    });

    return created;
  }

  public async updateAdmin(
    actorId: string,
    id: string,
    input: UpdateAdminInput
  ) {
    const target = await prisma.adminUser.findUnique({
      where: { id },
      include: { role: true },
    });
    if (!target) {
      throw new Error("Admin account not found.");
    }

    const isSelf = actorId === id;
    const isSeeded = isSeededPrimaryAdmin(target);
    const changingRole = Boolean(
      input.roleId && input.roleId !== target.roleId
    );
    const nextRole =
      (isSelf || isSeeded) && changingRole && input.roleId
        ? await prisma.role.findUnique({ where: { id: input.roleId } })
        : null;

    assertProtectedAdminChange({
      isSelf,
      isSeeded,
      nextIsActive: input.isActive,
      changingRole,
      nextRoleName: nextRole?.name,
    });

    if (input.username !== undefined) {
      const clash = await prisma.adminUser.findFirst({
        where: { username: input.username, NOT: { id } },
      });
      if (clash) {
        throw new Error(
          "That username is already taken. Please choose another."
        );
      }
    }
    if (input.email !== undefined) {
      const clash = await prisma.adminUser.findFirst({
        where: { email: input.email, NOT: { id } },
      });
      if (clash) {
        throw new Error("That email address is already registered.");
      }
    }

    const data = await buildAdminUpdatePayload(input, (raw) =>
      bcrypt.hash(raw, 12)
    );

    const updated = await prisma.adminUser.update({
      where: { id },
      data,
      select: { ...ADMIN_PUBLIC_SELECT, updatedAt: true },
    });

    await this.recordAudit(actorId, "UPDATE", "admins", id, {
      username: updated.username,
      role: updated.role.name,
      isActive: updated.isActive,
    });

    return updated;
  }

  public async deleteAdmin(actorId: string, id: string) {
    if (actorId === id) {
      throw new Error("You cannot delete your own active admin account.");
    }

    const target = await prisma.adminUser.findUnique({
      where: { id },
      include: { role: true },
    });
    if (!target) throw new Error("Admin account not found.");

    if (isSeededPrimaryAdmin(target)) {
      throw new Error("Cannot delete the primary seeded Owner account.");
    }

    if (target.role.name === "SUPER_ADMIN") {
      const superAdminCount = await prisma.adminUser.count({
        where: { isActive: true, role: { name: "SUPER_ADMIN" } },
      });
      if (superAdminCount <= 1) {
        throw new Error("Cannot delete the last active SUPER_ADMIN account.");
      }
    }

    await prisma.adminUser.delete({ where: { id } });
    await this.recordAudit(actorId, "DELETE", "admins", id, {
      username: target.username,
    });
  }

  public async recordAudit(
    adminUserId: string,
    action: string,
    resource: string,
    resourceId?: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    await prisma.auditLog.create({
      data: {
        adminUserId,
        action,
        resource,
        resourceId,
        metadata: metadata as Prisma.InputJsonValue | undefined,
      },
    });
  }
}

export const adminAuthService = new AdminAuthService();
