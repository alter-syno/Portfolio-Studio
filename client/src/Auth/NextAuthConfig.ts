import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { adminAuthService } from "@/Services/AdminAuthService";
import { LoginInputSchema } from "@/Validators/AuthValidator";

export function isGitHubGuestbookEnabled(): boolean {
  return Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() &&
    process.env.GITHUB_CLIENT_SECRET?.trim()
  );
}

const providers = [
  Credentials({
    id: "credentials",
    name: "Admin Credentials",
    credentials: {
      identifier: { label: "Username or Email", type: "text" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = LoginInputSchema.safeParse(credentials);
      if (!parsed.success) return null;

      const admin = await adminAuthService.authenticateCredentials(
        parsed.data.identifier,
        parsed.data.password
      );
      if (!admin) return null;

      return {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        image: admin.profilePhoto,
        username: admin.username,
        role: admin.role,
        permissions: admin.permissions,
        isAdmin: true,
        authorId: `admin:${admin.id}`,
        provider: "credentials",
      };
    },
  }),
  Google({
    clientId: process.env.GOOGLE_CLOUD_CLIENT_ID ?? "",
    clientSecret: process.env.GOOGLE_CLOUD_SECRET ?? "",
  }),
  ...(isGitHubGuestbookEnabled()
    ? [
        GitHub({
          clientId: process.env.GITHUB_CLIENT_ID ?? "",
          clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
        }),
      ]
    : []),
];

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
  providers,
  callbacks: {
    async signIn({ user, account, profile }) {
      const u = user as Record<string, unknown>;
      if (account?.provider === "google") {
        if (!user.email) return false;
        const gProfile = profile as { picture?: string } | undefined;
        const freshAvatar = gProfile?.picture ?? user.image ?? null;
        const authorId = `google:${account.providerAccountId}`;
        try {
          const admin = await adminAuthService.authenticateOAuthAdmin({
            provider: "google",
            email: user.email,
            providerAccountId: account.providerAccountId,
            image: freshAvatar,
            accessToken: account.access_token,
            refreshToken: account.refresh_token,
            expiresAt: account.expires_at,
          });
          if (admin) {
            u.id = admin.id;
            u.username = admin.username;
            u.role = admin.role;
            u.permissions = admin.permissions;
            u.image = freshAvatar ?? admin.profilePhoto ?? null;
            u.isAdmin = true;
            u.authorId = authorId;
            u.provider = "google";
            return true;
          }
        } catch {}

        u.id = authorId;
        u.username = "";
        u.role = "GUEST";
        u.permissions = [];
        u.image = freshAvatar;
        u.isAdmin = false;
        u.authorId = authorId;
        u.provider = "google";
        return true;
      }

      if (account?.provider === "github") {
        const gh = profile as
          | { login?: string; html_url?: string; avatar_url?: string }
          | undefined;
        const freshAvatar = gh?.avatar_url ?? user.image ?? null;
        const authorId = `github:${account.providerAccountId}`;
        if (user.email) {
          try {
            const admin = await adminAuthService.authenticateOAuthAdmin({
              provider: "github",
              email: user.email,
              providerAccountId: account.providerAccountId,
              image: freshAvatar,
              accessToken: account.access_token,
              refreshToken: account.refresh_token,
              expiresAt: account.expires_at,
            });
            if (admin) {
              u.id = admin.id;
              u.username = admin.username;
              u.website = gh?.html_url ?? "";
              u.role = admin.role;
              u.permissions = admin.permissions;
              u.image = freshAvatar ?? admin.profilePhoto ?? null;
              u.isAdmin = true;
              u.authorId = authorId;
              u.provider = "github";
              return true;
            }
          } catch {}
        }

        u.id = authorId;
        u.username = gh?.login ? `@${gh.login}` : "";
        u.website = gh?.html_url ?? "";
        u.role = "GUEST";
        u.permissions = [];
        u.image = freshAvatar;
        u.isAdmin = false;
        u.authorId = authorId;
        u.provider = "github";
        return true;
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        const u = user as Record<string, unknown>;
        token.adminId = String(u.id ?? token.sub ?? "");
        token.username = String(u.username ?? "");
        token.role = String(u.role ?? "GUEST");
        token.isAdmin = Boolean(u.isAdmin);
        token.authorId = String(u.authorId ?? u.id ?? token.sub ?? "");
        token.provider = String(u.provider ?? "google");
        token.website = String(u.website ?? "");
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
        sUser.isAdmin = Boolean(token.isAdmin);
        sUser.authorId = token.authorId;
        sUser.provider = token.provider;
        sUser.website = token.website;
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

export interface GuestbookSessionUser {
  authorId: string;
  name: string;
  email: string;
  image: string | null;
  handle: string;
  website: string;
  provider: string;
  isAdmin: boolean;
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const session = await auth();
  if (!session?.user) return null;
  const u = session.user as unknown as Partial<AdminSessionUser> & {
    isAdmin?: boolean;
  };
  if (!u.id || !u.role || !u.isAdmin || u.role === "GUEST") return null;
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

export async function getGuestbookSession(): Promise<GuestbookSessionUser | null> {
  const session = await auth();
  if (!session?.user) return null;
  const u = session.user as unknown as {
    id?: string;
    authorId?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    username?: string;
    website?: string;
    provider?: string;
    isAdmin?: boolean;
  };
  const authorId = u.authorId || u.id;
  if (!authorId) return null;
  return {
    authorId,
    name: u.name ?? "Guest",
    email: u.email ?? "",
    image: u.image ?? null,
    handle: u.username ?? "",
    website: u.website ?? "",
    provider: u.provider ?? "google",
    isAdmin: Boolean(u.isAdmin),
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
