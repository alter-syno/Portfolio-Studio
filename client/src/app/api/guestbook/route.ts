import { NextResponse } from "next/server";
import { getGuestbookSession } from "@/Auth/NextAuthConfig";
import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { ContactRateLimiter } from "@/Infrastructure/Security/ContactRateLimiter";
import { GuestbookSubmissionSchema } from "@/Validators/CommunityValidator";
import type { GuestbookEntry } from "@/Types/Portfolio";

const guestbookRateLimiter = new ContactRateLimiter({
  ipCooldownMs: 20_000,
  ipWindowMs: 15 * 60_000,
  ipWindowMax: 6,
  emailWindowMs: 60 * 60_000,
  emailWindowMax: 6,
  globalWindowMs: 60_000,
  globalWindowMax: 30,
});

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function GET() {
  const session = await getGuestbookSession();
  try {
    const client = createRustApiClient();
    if (session?.image) {
      await client
        .request({
          method: "POST",
          path: RUST_API_ROUTES.guestbookSyncAvatar,
          body: {
            authorId: session.authorId,
            avatarUrl: session.image,
          },
        })
        .catch(() => null);
    }
    const entries = await client.request<GuestbookEntry[]>({
      method: "GET",
      path: RUST_API_ROUTES.guestbook,
    });
    const list = Array.isArray(entries) ? entries : [];
    const safeEntries = list.map((entry) => {
      const isOwner = Boolean(
        session && entry.authorId && entry.authorId === session.authorId
      );
      return {
        ...entry,
        images: Array.isArray(entry.images) ? entry.images : [],
        authorAvatar:
          isOwner && session?.image ? session.image : entry.authorAvatar,
        reactions: Array.isArray(entry.reactions) ? entry.reactions : [],
        isOwner,
        hasReacted: Boolean(
          session &&
          Array.isArray(entry.reactions) &&
          entry.reactions.includes(session.authorId)
        ),
        reactionCount: Array.isArray(entry.reactions)
          ? entry.reactions.length
          : 0,
        authorId: undefined,
      };
    });
    return NextResponse.json({ data: safeEntries });
  } catch {
    return NextResponse.json({ data: [], offline: true });
  }
}

export async function POST(request: Request) {
  const session = await getGuestbookSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in with Google or GitHub to sign the guestbook." },
      { status: 401 }
    );
  }

  try {
    const raw = (await request.json()) as Record<string, unknown>;
    const parsed = GuestbookSubmissionSchema.safeParse({
      name:
        typeof raw.name === "string" && raw.name.trim()
          ? raw.name
          : session.name,
      handle: raw.handle ?? session.handle,
      website: raw.website ?? session.website,
      message: raw.message,
      images: Array.isArray(raw.images) ? raw.images : [],
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        { error: first?.message || "Please check your note and try again." },
        { status: 400 }
      );
    }

    const ip = extractClientIp(request);
    const guard = guestbookRateLimiter.checkAndConsume({
      ip,
      email: session.authorId,
      subject: "guestbook",
      message: parsed.data.message,
    });
    if (!guard.allowed) {
      return NextResponse.json(
        {
          error: guard.reason || "Too many notes. Please wait a moment.",
          retryAfterSeconds: guard.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(guard.retryAfterSeconds ?? 20) },
        }
      );
    }

    const client = createRustApiClient();
    const profile = await client
      .request<{ username: string; website?: string | null }>({
        method: "POST",
        path: RUST_API_ROUTES.guestbookProfileEnsure,
        body: {
          authorId: session.authorId,
          name: session.name,
          preferredHandle: session.handle || null,
          website: session.website || null,
          avatarUrl: session.image,
        },
      })
      .catch(() => null);

    const handle = profile?.username
      ? `@${profile.username}`
      : parsed.data.handle ||
        `@${session.name.toLowerCase().replace(/[^a-z0-9]/g, "") || "guest"}`;
    const website = profile?.website ?? (parsed.data.website || null);

    const created = await client.request<GuestbookEntry>({
      method: "POST",
      path: RUST_API_ROUTES.guestbook,
      body: {
        authorId: session.authorId,
        authorAvatar: session.image,
        authorProvider: session.provider,
        name: parsed.data.name,
        handle,
        website,
        message: parsed.data.message,
        images: parsed.data.images,
        approved: true,
      },
    });

    return NextResponse.json(
      {
        data: {
          ...created,
          reactions: [],
          isOwner: true,
          hasReacted: false,
          reactionCount: 0,
          authorId: undefined,
        },
        message: "Your note has been added to the guestbook!",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save your note right now. Please try again." },
      { status: 502 }
    );
  }
}
