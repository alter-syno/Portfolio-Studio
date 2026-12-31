import { NextResponse } from "next/server";
import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const range = url.searchParams.get("range") || "7d";

  try {
    const client = createRustApiClient();
    const summary = await client.request<unknown>({
      method: "GET",
      path: RUST_API_ROUTES.analyticsPublic(range),
      revalidateSeconds: 30,
    });
    return NextResponse.json({ data: summary }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Public stats are temporarily unavailable." },
      { status: 502 }
    );
  }
}
