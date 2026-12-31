import { NextResponse } from "next/server";
import { getAdminSession } from "@/Auth/NextAuthConfig";
import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const range = url.searchParams.get("range") || "7d";
  const scope = url.searchParams.get("scope") || "all";

  try {
    const client = createRustApiClient();
    const res = await client.request<unknown>({
      method: "GET",
      path: RUST_API_ROUTES.analyticsSummary(range, scope),
      adminContext: {
        adminId: session.id,
        role: session.role,
        permissions: session.permissions,
      },
    });
    return NextResponse.json({ data: res }, { status: 200 });
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Could not load analytics stats right now.";
    const friendly = msg.includes("(404)")
      ? "Analytics endpoint is not active on the running Rust server yet. Restart the local server (scripts/run-local.ps1) and refresh."
      : msg;
    return NextResponse.json({ error: friendly }, { status: 502 });
  }
}
