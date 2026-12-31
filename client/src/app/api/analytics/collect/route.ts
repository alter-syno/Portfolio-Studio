import { NextResponse } from "next/server";
import { z } from "zod";
import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import {
  computeVisitorHash,
  parseReferrerDomain,
  parseUserAgent,
  resolveCountry,
  resolveVisitorIp,
} from "@/Infrastructure/Analytics/ClientTelemetry";

const CollectSchema = z.object({
  path: z.string().trim().min(1).max(240),
  referrer: z.string().max(400).optional().default(""),
  screenSize: z.string().max(32).optional().default(""),
  sessionId: z.string().max(80).optional().default(""),
  durationMs: z.number().int().min(0).max(3_600_000).optional().default(0),
});

export async function POST(req: Request) {
  const raw = await req.json().catch(() => null);
  const parsed = CollectSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const ua = req.headers.get("user-agent") ?? "";
  const visitorIp = resolveVisitorIp(req);
  const country = resolveCountry(req, visitorIp);
  const { deviceType, browser, os } = parseUserAgent(ua);
  const referrerDomain = parseReferrerDomain(
    parsed.data.referrer,
    req.headers.get("host")
  );
  const visitorHash = computeVisitorHash(visitorIp, ua);
  const pageGroup = parsed.data.path.startsWith("/admin") ? "admin" : "public";

  try {
    const client = createRustApiClient();
    await client.request({
      method: "POST",
      path: RUST_API_ROUTES.analyticsEvents,
      body: {
        path: parsed.data.path,
        pageGroup,
        referrer: parsed.data.referrer,
        referrerDomain,
        visitorIp,
        visitorHash,
        sessionId: parsed.data.sessionId || visitorHash,
        deviceType,
        browser,
        os,
        screenSize: parsed.data.screenSize,
        country,
        durationMs: parsed.data.durationMs,
      },
    });
  } catch {
    return NextResponse.json({ ok: false, queued: false }, { status: 202 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
