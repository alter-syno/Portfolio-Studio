import { NextResponse } from "next/server";
import { getGuestbookSession } from "@/Auth/NextAuthConfig";
import {
  createRustApiClient,
  RustApiError,
} from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { GuestbookSubmissionSchema } from "@/Validators/CommunityValidator";
import type { GuestbookEntry } from "@/Types/Portfolio";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getGuestbookSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to edit your note." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const raw = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!raw) {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const parsed = GuestbookSubmissionSchema.safeParse({
    name:
      typeof raw.name === "string" && raw.name.trim() ? raw.name : session.name,
    handle: raw.handle ?? "",
    website: raw.website ?? "",
    message: raw.message,
    images: Array.isArray(raw.images) ? raw.images : [],
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your note." },
      { status: 400 }
    );
  }

  try {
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

    const updated = await client.request<GuestbookEntry>({
      method: "PUT",
      path: RUST_API_ROUTES.guestbookItem(id),
      body: {
        id,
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

    const reactions = Array.isArray(updated.reactions) ? updated.reactions : [];
    return NextResponse.json({
      data: {
        ...updated,
        reactions,
        isOwner: true,
        hasReacted: reactions.includes(session.authorId),
        reactionCount: reactions.length,
        authorId: undefined,
      },
      message: "Your note has been updated.",
    });
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Could not update your note right now." },
      { status: 502 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getGuestbookSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to delete your note." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  try {
    const client = createRustApiClient();
    await client.request({
      method: "DELETE",
      path: `${RUST_API_ROUTES.guestbookItem(id)}?authorId=${encodeURIComponent(session.authorId)}`,
    });
    return NextResponse.json({ message: "Your note has been deleted." });
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Could not delete your note right now." },
      { status: 502 }
    );
  }
}
