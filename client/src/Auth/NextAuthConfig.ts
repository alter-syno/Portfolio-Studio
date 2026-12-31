import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { adminAuthService } from "@/Services/AdminAuthService";
import { LoginInputSchema } from "@/Validators/AuthValidator";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  providers: [
    Credentials({
      id: "credentials",
      name: "Admin Credentials",
      credentials: {
        identifier: { label: "Username or Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = LoginInputSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const admin = await adminAuthService.authenticateCredentials(
          parsed.data.identifier,
          parsed.data.password
        );
        if (!admin) {
          return null;
        }

        return {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          image: admin.profilePhoto,
          username: admin.username,
          role: admin.role,
          permissions: admin.permissions,
        };
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLOUD_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLOUD_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) return false;
        const admin = await adminAuthService.authenticateGoogleAdmin({
          email: user.email,
          providerAccountId: account.providerAccountId,
          image: user.image,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at,
        });
        if (!admin) {
          return "/admin/login?error=UnauthorizedAdmin";
        }
        (user as Record<string, unknown>).id = admin.id;
        (user as Record<string, unknown>).username = admin.username;
        (user as Record<string, unknown>).role = admin.role;
        (user as Record<string, unknown>).permissions = admin.permissions;
        (user as Record<string, unknown>).image = admin.profilePhoto;
        return true;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        const u = user as Record<string, unknown>;
        token.adminId = String(u.id ?? token.sub ?? "");
        token.username = String(u.username ?? "");
        token.role = String(u.role ?? "VIEWER");
        token.permissions = Array.isArray(u.permissions)
          ? (u.permissions as string[])
          : [];
        token.profilePhoto = (u.image as string | null) ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const sUser = session.user as unknown as Record<string, unknown>;
        sUser.id = token.adminId;
        sUser.username = token.username;
        sUser.role = token.role;
        sUser.permissions = token.permissions;
        sUser.image = token.profilePhoto;
      }
      return session;
    },
  },
});

export interface AdminSessionUser {
  id: string;
  username: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  permissions: string[];
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const session = await auth();
  if (!session?.user) return null;
  const u = session.user as unknown as Partial<AdminSessionUser>;
  if (!u.id || !u.role) return null;
  return {
    id: u.id,
    username: u.username ?? "",
    name: u.name ?? "",
    email: u.email ?? "",
    image: u.image ?? null,
    role: u.role,
    permissions: Array.isArray(u.permissions) ? u.permissions : [],
  };
}

export function hasAdminPermission(
  session: AdminSessionUser,
  resource: string,
  action: string
): boolean {
  if (session.role === "SUPER_ADMIN") return true;
  return session.permissions.includes(`${resource}:${action}`);
}
