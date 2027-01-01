import { NextResponse } from "next/server";
import { getGuestbookSession } from "@/Auth/NextAuthConfig";
import {
  createRustApiClient,
  RustApiError,
} from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { GuestbookProfileSettingsSchema } from "@/Validators/CommunityValidator";

export interface GuestbookProfileResponse {
  authorId: string;
  username: string;
  website?: string | null;
  avatarUrl?: string | null;
}

export async function GET() {
  const session = await getGuestbookSession();
  if (!session) {
    return NextResponse.json({ data: null });
  }

  try {
    const client = createRustApiClient();
    const profile = await client.request<GuestbookProfileResponse>({
      method: "POST",
      path: RUST_API_ROUTES.guestbookProfileEnsure,
      body: {
        authorId: session.authorId,
        name: session.name,
        preferredHandle: session.handle || null,
        website: session.website || null,
        avatarUrl: session.image,
      },
    });
    return NextResponse.json({
      data: {
        username: profile.username,
        website: profile.website ?? "",
        avatarUrl: profile.avatarUrl ?? session.image,
      },
    });
  } catch {
    const fallback = session.name
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, "")
      .slice(0, 24);
    return NextResponse.json({
      data: {
        username: fallback.length >= 3 ? fallback : "guest",
        website: session.website ?? "",
        avatarUrl: session.image,
      },
    });
  }
}

export async function PUT(request: Request) {
  const session = await getGuestbookSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to update your profile settings." },
      { status: 401 }
    );
  }

  const raw = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!raw) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = GuestbookProfileSettingsSchema.safeParse({
    username: raw.username ?? "",
    website: raw.website ?? "",
  });
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please check your profile settings.",
      },
      { status: 400 }
    );
  }

  try {
    const client = createRustApiClient();
    const updated = await client.request<GuestbookProfileResponse>({
      method: "PUT",
      path: RUST_API_ROUTES.guestbookProfile,
      body: {
        authorId: session.authorId,
        username: parsed.data.username,
        website: parsed.data.website || null,
        avatarUrl: session.image,
      },
    });
    return NextResponse.json({
      data: {
        username: updated.username,
        website: updated.website ?? "",
        avatarUrl: updated.avatarUrl ?? session.image,
      },
      message: "Profile settings updated across your guestbook notes.",
    });
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Could not save profile settings right now." },
      { status: 502 }
    );
  }
}
