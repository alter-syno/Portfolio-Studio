import crypto from "crypto";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
  reason?: string;
}

interface RateLimitConfig {
  ipCooldownMs: number;
  ipWindowMs: number;
  ipWindowMax: number;
  emailWindowMs: number;
  emailWindowMax: number;
  globalWindowMs: number;
  globalWindowMax: number;
  duplicateWindowMs: number;
  maxTrackedKeys: number;
}

const DEFAULT_CONFIG: RateLimitConfig = {
  ipCooldownMs: 45_000,
  ipWindowMs: 15 * 60_000,
  ipWindowMax: 3,
  emailWindowMs: 60 * 60_000,
  emailWindowMax: 4,
  globalWindowMs: 60_000,
  globalWindowMax: 30,
  duplicateWindowMs: 10 * 60_000,
  maxTrackedKeys: 5_000,
};

export class ContactRateLimiter {
  private readonly config: RateLimitConfig;
  private readonly ipTimestamps = new Map<string, number[]>();
  private readonly emailTimestamps = new Map<string, number[]>();
  private readonly duplicateHashes = new Map<string, number>();
  private globalTimestamps: number[] = [];

  public constructor(config: Partial<RateLimitConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  public checkAndConsume(params: {
    ip: string;
    email: string;
    subject: string;
    message: string;
    now?: number;
  }): RateLimitResult {
    const now = params.now ?? Date.now();
    this.pruneAll(now);

    this.globalTimestamps = this.globalTimestamps.filter(
      (t) => now - t < this.config.globalWindowMs
    );
    if (this.globalTimestamps.length >= this.config.globalWindowMax) {
      const oldest = this.globalTimestamps[0] ?? now;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + this.config.globalWindowMs - now) / 1000)
      );
      return {
        allowed: false,
        retryAfterSeconds,
        remaining: 0,
        reason:
          "Too many messages are being sent right now. Please wait a moment and try again.",
      };
    }

    const ipKey = this.normalizeKey(params.ip || "unknown");
    const ipHits = (this.ipTimestamps.get(ipKey) ?? []).filter(
      (t) => now - t < this.config.ipWindowMs
    );

    const lastIpHit = ipHits[ipHits.length - 1];
    if (lastIpHit !== undefined && now - lastIpHit < this.config.ipCooldownMs) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((lastIpHit + this.config.ipCooldownMs - now) / 1000)
      );
      return {
        allowed: false,
        retryAfterSeconds,
        remaining: Math.max(0, this.config.ipWindowMax - ipHits.length),
        reason: `Please wait ${retryAfterSeconds}s before sending another message.`,
      };
    }

    if (ipHits.length >= this.config.ipWindowMax) {
      const oldest = ipHits[0] ?? now;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + this.config.ipWindowMs - now) / 1000)
      );
      const mins = Math.ceil(retryAfterSeconds / 60);
      return {
        allowed: false,
        retryAfterSeconds,
        remaining: 0,
        reason: `Message limit reached. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.`,
      };
    }

    const emailKey = this.normalizeKey(params.email);
    const emailHits = (this.emailTimestamps.get(emailKey) ?? []).filter(
      (t) => now - t < this.config.emailWindowMs
    );

    if (emailHits.length >= this.config.emailWindowMax) {
      const oldest = emailHits[0] ?? now;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + this.config.emailWindowMs - now) / 1000)
      );
      const mins = Math.ceil(retryAfterSeconds / 60);
      return {
        allowed: false,
        retryAfterSeconds,
        remaining: 0,
        reason: `Too many messages sent from this email address. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.`,
      };
    }

    const dupHash = this.hashPayload(ipKey, params.subject, params.message);
    const dupAt = this.duplicateHashes.get(dupHash);
    if (dupAt !== undefined && now - dupAt < this.config.duplicateWindowMs) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((dupAt + this.config.duplicateWindowMs - now) / 1000)
      );
      return {
        allowed: false,
        retryAfterSeconds,
        remaining: Math.max(0, this.config.ipWindowMax - ipHits.length),
        reason:
          "You already sent this exact message recently. Please wait before resending.",
      };
    }

    ipHits.push(now);
    emailHits.push(now);
    this.globalTimestamps.push(now);
    this.ipTimestamps.set(ipKey, ipHits);
    this.emailTimestamps.set(emailKey, emailHits);
    this.duplicateHashes.set(dupHash, now);

    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, this.config.ipWindowMax - ipHits.length),
    };
  }

  public reset() {
    this.ipTimestamps.clear();
    this.emailTimestamps.clear();
    this.duplicateHashes.clear();
    this.globalTimestamps = [];
  }

  private normalizeKey(raw: string): string {
    return raw.trim().toLowerCase().slice(0, 180);
  }

  private hashPayload(ip: string, subject: string, message: string): string {
    return crypto
      .createHash("sha256")
      .update(
        `${ip}|${subject.trim().toLowerCase()}|${message.trim().toLowerCase()}`
      )
      .digest("hex");
  }

  private pruneAll(now: number) {
    if (this.ipTimestamps.size > this.config.maxTrackedKeys) {
      for (const [key, list] of this.ipTimestamps) {
        const fresh = list.filter((t) => now - t < this.config.ipWindowMs);
        if (fresh.length === 0) {
          this.ipTimestamps.delete(key);
        } else {
          this.ipTimestamps.set(key, fresh);
        }
      }
      if (this.ipTimestamps.size > this.config.maxTrackedKeys) {
        this.ipTimestamps.clear();
      }
    }

    if (this.emailTimestamps.size > this.config.maxTrackedKeys) {
      for (const [key, list] of this.emailTimestamps) {
        const fresh = list.filter((t) => now - t < this.config.emailWindowMs);
        if (fresh.length === 0) {
          this.emailTimestamps.delete(key);
        } else {
          this.emailTimestamps.set(key, fresh);
        }
      }
      if (this.emailTimestamps.size > this.config.maxTrackedKeys) {
        this.emailTimestamps.clear();
      }
    }

    if (this.duplicateHashes.size > this.config.maxTrackedKeys) {
      for (const [hash, ts] of this.duplicateHashes) {
        if (now - ts >= this.config.duplicateWindowMs) {
          this.duplicateHashes.delete(hash);
        }
      }
      if (this.duplicateHashes.size > this.config.maxTrackedKeys) {
        this.duplicateHashes.clear();
      }
    }
  }
}

export function extractClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "local";
}

const globalForLimiter = globalThis as unknown as {
  contactRateLimiter?: ContactRateLimiter;
};

export const contactRateLimiter =
  globalForLimiter.contactRateLimiter ?? new ContactRateLimiter();

if (process.env.NODE_ENV !== "production") {
  globalForLimiter.contactRateLimiter = contactRateLimiter;
}
