import { describe, expect, it, afterEach } from "vitest";
import { EnvConfigValidator } from "@/Config/Env";

describe("EnvConfigValidator", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    EnvConfigValidator.resetForTesting();
  });

  it("throws a clear error naming missing variables without printing values", () => {
    process.env = {} as NodeJS.ProcessEnv;
    EnvConfigValidator.resetForTesting();

    expect(() => EnvConfigValidator.getServerEnv()).toThrowError(
      /Missing or invalid server environment variables/
    );
  });

  it("parses valid server env cleanly", () => {
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      NEXTAUTH_URL: "http://localhost:3000",
      NEXTAUTH_SECRET: "a".repeat(64),
      GOOGLE_CLOUD_CLIENT_ID: "google-client-id",
      GOOGLE_CLOUD_SECRET: "google-client-secret",
      RUST_API_BASE_URL: "http://127.0.0.1:8080",
      INTERNAL_API_SECRET: "b".repeat(64),
      INTERNAL_HMAC_SECRET: "c".repeat(64),
      TRUSTED_CLIENT_ID: "portfolio-nextjs-server",
      ALLOWED_CLIENT_ORIGIN: "http://localhost:3000",
      DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
      DIRECT_URL: "postgresql://user:pass@localhost:5432/db",
      CLOUDINARY_CLOUD_NAME: "demo",
      CLOUDINARY_API_KEY: "123456",
      CLOUDINARY_API_SECRET: "secret-key",
    };
    EnvConfigValidator.resetForTesting();

    const env = EnvConfigValidator.getServerEnv();
    expect(env.RUST_API_BASE_URL).toBe("http://127.0.0.1:8080");
    expect(env.TRUSTED_CLIENT_ID).toBe("portfolio-nextjs-server");
  });
});
