import { describe, expect, it } from "vitest";
import { ContactRateLimiter } from "@/Infrastructure/Security/ContactRateLimiter";

describe("ContactRateLimiter", () => {
  it("enforces per-IP cooldown, sliding window, and duplicate suppression", () => {
    const limiter = new ContactRateLimiter({
      ipCooldownMs: 45_000,
      ipWindowMs: 15 * 60_000,
      ipWindowMax: 3,
      emailWindowMs: 60 * 60_000,
      emailWindowMax: 4,
      globalWindowMs: 60_000,
      globalWindowMax: 30,
      duplicateWindowMs: 10 * 60_000,
    });

    const t0 = 1_000_000;

    const first = limiter.checkAndConsume({
      ip: "203.0.113.10",
      email: "alice@example.com",
      subject: "Project inquiry",
      message: "Hello Jhon, I would like to discuss a project.",
      now: t0,
    });
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(2);

    const tooFast = limiter.checkAndConsume({
      ip: "203.0.113.10",
      email: "alice@example.com",
      subject: "Second inquiry",
      message: "Following up immediately before cooldown expires.",
      now: t0 + 10_000,
    });
    expect(tooFast.allowed).toBe(false);
    expect(tooFast.retryAfterSeconds).toBe(35);

    const duplicate = limiter.checkAndConsume({
      ip: "203.0.113.10",
      email: "alice@example.com",
      subject: "Project inquiry",
      message: "Hello Jhon, I would like to discuss a project.",
      now: t0 + 50_000,
    });
    expect(duplicate.allowed).toBe(false);

    const second = limiter.checkAndConsume({
      ip: "203.0.113.10",
      email: "alice@example.com",
      subject: "Second inquiry",
      message: "Different message after cooldown window.",
      now: t0 + 50_000,
    });
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(1);

    const third = limiter.checkAndConsume({
      ip: "203.0.113.10",
      email: "alice@example.com",
      subject: "Third inquiry",
      message: "Third unique message within window.",
      now: t0 + 100_000,
    });
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);

    const fourthBlocked = limiter.checkAndConsume({
      ip: "203.0.113.10",
      email: "alice@example.com",
      subject: "Fourth inquiry",
      message: "Should be blocked by IP window max.",
      now: t0 + 160_000,
    });
    expect(fourthBlocked.allowed).toBe(false);
    expect(fourthBlocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("enforces global DDoS burst shield across rotating IPs", () => {
    const limiter = new ContactRateLimiter({
      globalWindowMs: 60_000,
      globalWindowMax: 2,
    });

    const t0 = 5_000_000;
    expect(
      limiter.checkAndConsume({
        ip: "198.51.100.1",
        email: "u1@example.com",
        subject: "Hi 1",
        message: "Valid message body number one.",
        now: t0,
      }).allowed
    ).toBe(true);

    expect(
      limiter.checkAndConsume({
        ip: "198.51.100.2",
        email: "u2@example.com",
        subject: "Hi 2",
        message: "Valid message body number two.",
        now: t0 + 1_000,
      }).allowed
    ).toBe(true);

    const burstBlocked = limiter.checkAndConsume({
      ip: "198.51.100.3",
      email: "u3@example.com",
      subject: "Hi 3",
      message: "Valid message body number three.",
      now: t0 + 2_000,
    });
    expect(burstBlocked.allowed).toBe(false);
    expect(burstBlocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
