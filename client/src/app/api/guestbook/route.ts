import { NextResponse } from "next/server";
import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { ContactRateLimiter } from "@/Infrastructure/Security/ContactRateLimiter";
import { GuestbookSubmissionSchema } from "@/Validators/CommunityValidator";
import type { GuestbookEntry } from "@/Types/Portfolio";

const guestbookRateLimiter = new ContactRateLimiter({
  ipCooldownMs: 30_000,
  ipWindowMs: 15 * 60_000,
  ipWindowMax: 4,
  emailWindowMs: 60 * 60_000,
  emailWindowMax: 4,
  globalWindowMs: 60_000,
  globalWindowMax: 25,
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
  try {
    const client = createRustApiClient();
    const entries = await client.request<GuestbookEntry[]>({
      method: "GET",
      path: RUST_API_ROUTES.guestbook,
    });
    return NextResponse.json({
      data: Array.isArray(entries) ? entries : [],
    });
  } catch {
    return NextResponse.json({
      data: [],
      offline: true,
    });
  }
}

export async function POST(request: Request) {
  try {
    const raw = (await request.json()) as Record<string, unknown>;
    if (typeof raw.company === "string" && raw.company.trim().length > 0) {
      return NextResponse.json({
        message: "Thanks for signing the guestbook!",
      });
    }

    const startedAt =
      typeof raw.startedAt === "number" ? raw.startedAt : undefined;
    if (startedAt && Date.now() - startedAt < 1200) {
      return NextResponse.json(
        { error: "Please take a moment before submitting your note." },
        { status: 429 }
      );
    }

    const parsed = GuestbookSubmissionSchema.safeParse({
      name: raw.name,
      handle: raw.handle,
      website: raw.website,
      message: raw.message,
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
      email: parsed.data.name.toLowerCase(),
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
          headers: { "Retry-After": String(guard.retryAfterSeconds ?? 30) },
        }
      );
    }

    const client = createRustApiClient();
    const created = await client.request<GuestbookEntry>({
      method: "POST",
      path: RUST_API_ROUTES.guestbook,
      body: {
        name: parsed.data.name,
        handle: parsed.data.handle || null,
        website: parsed.data.website || null,
        message: parsed.data.message,
        approved: true,
      },
    });

    return NextResponse.json(
      { data: created, message: "Your note has been added to the guestbook!" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save your note right now. Please try again." },
      { status: 502 }
    );
  }
}
