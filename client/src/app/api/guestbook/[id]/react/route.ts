import { NextResponse } from "next/server";
import { getGuestbookSession } from "@/Auth/NextAuthConfig";
import {
  createRustApiClient,
  RustApiError,
} from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import type { GuestbookEntry } from "@/Types/Portfolio";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getGuestbookSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sign in to react to guestbook notes." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  try {
    const client = createRustApiClient();
    const updated = await client.request<GuestbookEntry>({
      method: "POST",
      path: RUST_API_ROUTES.guestbookReact(id),
      body: { authorId: session.authorId },
    });
    const reactions = Array.isArray(updated.reactions) ? updated.reactions : [];
    return NextResponse.json({
      data: {
        id: updated.id,
        hasReacted: reactions.includes(session.authorId),
        reactionCount: reactions.length,
      },
    });
  } catch (err) {
    if (err instanceof RustApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Could not update reaction right now." },
      { status: 502 }
    );
  }
}
