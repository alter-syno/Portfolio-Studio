export interface AuthenticatedAdmin {
  id: string;
  username: string;
  name: string;
  email: string;
  profilePhoto: string | null;
  role: string;
  roleId: string;
  permissions: string[];
}

export const ADMIN_ROLE_PERMISSIONS_INCLUDE = {
  role: {
    include: {
      permissions: {
        include: { permission: true },
      },
    },
  },
} as const;

export const ADMIN_PUBLIC_SELECT = {
  id: true,
  username: true,
  name: true,
  email: true,
  profilePhoto: true,
  isActive: true,
  roleId: true,
  role: { select: { id: true, name: true, description: true } },
} as const;

export async function withDbRetry<T>(fn: () => Promise<T>): Promise<T> {
  const delays = [500, 1200];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const e = err as { code?: string; name?: string; message?: string };
      const transient =
        e?.code === "P1001" ||
        e?.code === "P1017" ||
        e?.name === "PrismaClientInitializationError" ||
        (typeof e?.message === "string" &&
          e.message.includes("Can't reach database server"));
      if (!transient || attempt === delays.length) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, delays[attempt]));
    }
  }
  return await fn();
}

export function mapAuthenticatedAdmin(
  admin: {
    id: string;
    username: string;
    name: string;
    email: string;
    profilePhoto: string | null;
    roleId: string;
    role: {
      name: string;
      permissions: { permission: { resource: string; action: string } }[];
    };
  },
  fallbackPhoto?: string | null
): AuthenticatedAdmin {
  return {
    id: admin.id,
    username: admin.username,
    name: admin.name,
    email: admin.email,
    profilePhoto: admin.profilePhoto ?? fallbackPhoto ?? null,
    role: admin.role.name,
    roleId: admin.roleId,
    permissions: admin.role.permissions.map(
      (rp) => `${rp.permission.resource}:${rp.permission.action}`
    ),
  };
}

export function isSeededPrimaryAdmin(admin: {
  username: string;
  email: string;
  createdById?: string | null;
  role: { name: string };
}): boolean {
  const seedUser = (process.env.SEED_ADMIN_USERNAME || "jhon")
    .trim()
    .toLowerCase();
  const seedEmail = (process.env.SEED_ADMIN_EMAIL || "contact@jhonladines.top")
    .trim()
    .toLowerCase();
  return (
    admin.username.toLowerCase() === seedUser ||
    admin.email.toLowerCase() === seedEmail ||
    (admin.createdById === null && admin.role.name === "SUPER_ADMIN")
  );
}

export function assertProtectedAdminChange(params: {
  isSelf: boolean;
  isSeeded: boolean;
  nextIsActive?: boolean;
  changingRole: boolean;
  nextRoleName?: string;
}): void {
  if (params.isSelf && params.nextIsActive === false) {
    throw new Error("You cannot disable your own active admin account.");
  }
  if (params.isSeeded && params.nextIsActive === false) {
    throw new Error("Cannot disable the primary seeded Owner account.");
  }
  if (
    (params.isSelf || params.isSeeded) &&
    params.changingRole &&
    params.nextRoleName !== "SUPER_ADMIN"
  ) {
    throw new Error(
      params.isSeeded
        ? "Cannot downgrade the primary seeded Owner role."
        : "You cannot downgrade your own active role."
    );
  }
}

export async function buildAdminUpdatePayload(
  input: {
    username?: string;
    name?: string;
    email?: string;
    roleId?: string;
    profilePhoto?: string;
    isActive?: boolean;
    password?: string;
  },
  hashPassword: (raw: string) => Promise<string>
): Promise<Record<string, unknown>> {
  const data: Record<string, unknown> = {};
  if (input.username !== undefined) data.username = input.username;
  if (input.name !== undefined) data.name = input.name;
  if (input.email !== undefined) data.email = input.email;
  if (input.roleId !== undefined) data.roleId = input.roleId;
  if (input.profilePhoto !== undefined) {
    data.profilePhoto = input.profilePhoto || null;
  }
  if (input.isActive !== undefined) data.isActive = input.isActive;
  if (input.password && input.password.length >= 12) {
    data.passwordHash = await hashPassword(input.password);
  }
  return data;
}
