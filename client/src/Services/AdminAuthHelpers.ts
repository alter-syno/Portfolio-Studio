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
