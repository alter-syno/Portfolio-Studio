import { NextResponse } from "next/server";
import { ContactSubmissionSchema } from "@/Validators/ContactValidator";
import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { brevoEmailService } from "@/Infrastructure/Email/BrevoEmailService";
import {
  contactRateLimiter,
  extractClientIp,
} from "@/Infrastructure/Security/ContactRateLimiter";

const MAX_BODY_BYTES = 16_384;
const MIN_HUMAN_FILL_MS = 1_500;

function hasValidOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!hasValidOrigin(req)) {
    return NextResponse.json(
      { error: "Forbidden request origin." },
      { status: 403 }
    );
  }

  const contentLength = Number(req.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Payload is too large." },
      { status: 413 }
    );
  }

  const rawText = await req.text().catch(() => "");
  if (rawText.length > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Payload is too large." },
      { status: 413 }
    );
  }

  let raw: unknown = null;
  try {
    raw = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = ContactSubmissionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Please check your form fields.",
        details: parsed.error.issues,
      },
      { status: 422 }
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { error: "Spam submission detected." },
      { status: 429, headers: { "Retry-After": "300" } }
    );
  }

  if (
    typeof parsed.data.startedAt === "number" &&
    Date.now() - parsed.data.startedAt < MIN_HUMAN_FILL_MS
  ) {
    return NextResponse.json(
      {
        error:
          "Submission was sent too quickly. Please review your message and try again.",
        retryAfterSeconds: 5,
      },
      { status: 429, headers: { "Retry-After": "5" } }
    );
  }

  const { name, email, subject, message } = parsed.data;
  const ip = extractClientIp(req);
  const limit = contactRateLimiter.checkAndConsume({
    ip,
    email,
    subject,
    message,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error:
          limit.reason ||
          "Too many requests. Please wait a moment before trying again.",
        retryAfterSeconds: limit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "X-RateLimit-Remaining": String(limit.remaining),
        },
      }
    );
  }

  const cleanPayload = { name, email, subject, message };

  let savedToDb = false;
  try {
    const client = createRustApiClient();
    await client.request({
      method: "POST",
      path: RUST_API_ROUTES.contactMessages,
      body: cleanPayload,
    });
    savedToDb = true;
  } catch {
    savedToDb = false;
  }

  const emailStatus = await brevoEmailService.sendContactEmails(cleanPayload);

  if (!savedToDb && !emailStatus.ownerNotified) {
    return NextResponse.json(
      {
        error:
          "Could not deliver your message right now. Please try emailing contact@jhonladines.top directly.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      message: emailStatus.senderConfirmed
        ? "Message sent! A confirmation email is on its way to your inbox."
        : "Message sent! Thank you for reaching out.",
      savedToDb,
      ...emailStatus,
    },
    {
      status: 201,
      headers: {
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    }
  );
}
