import { z } from "zod";

const ServerEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),
  NEXTAUTH_SECRET: z
    .string()
    .min(32, "NEXTAUTH_SECRET must be at least 32 characters"),
  GOOGLE_CLOUD_CLIENT_ID: z
    .string()
    .min(1, "GOOGLE_CLOUD_CLIENT_ID is required"),
  GOOGLE_CLOUD_SECRET: z.string().min(1, "GOOGLE_CLOUD_SECRET is required"),
  RUST_API_BASE_URL: z.string().url().default("http://127.0.0.1:8080"),
  INTERNAL_API_SECRET: z
    .string()
    .min(32, "INTERNAL_API_SECRET must be at least 32 characters"),
  INTERNAL_HMAC_SECRET: z
    .string()
    .min(32, "INTERNAL_HMAC_SECRET must be at least 32 characters"),
  TRUSTED_CLIENT_ID: z.string().min(1).default("portfolio-nextjs-server"),
  ALLOWED_CLIENT_ORIGIN: z
    .string()
    .min(1)
    .refine(
      (val) =>
        val
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .every((item) => {
            try {
              new URL(item);
              return true;
            } catch {
              return false;
            }
          }),
      "ALLOWED_CLIENT_ORIGIN must contain valid URL(s)"
    )
    .default(
      "http://localhost:3000,https://jhonladines.top,https://www.jhonladines.top,https://jhonladines.vercel.app"
    ),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DIRECT_URL: z.string().min(1, "DIRECT_URL is required"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),
});

export type ServerEnvConfig = z.infer<typeof ServerEnvSchema>;

class EnvConfigValidator {
  private static cached: ServerEnvConfig | null = null;

  public static getServerEnv(): ServerEnvConfig {
    if (this.cached) {
      return this.cached;
    }

    const parsed = ServerEnvSchema.safeParse(process.env);
    if (!parsed.success) {
      const missingKeys = parsed.error.issues.map((issue) =>
        issue.path.join(".")
      );
      throw new Error(
        `Missing or invalid server environment variables: ${Array.from(new Set(missingKeys)).join(", ")}`
      );
    }

    this.cached = parsed.data;
    return this.cached;
  }

  public static resetForTesting(): void {
    this.cached = null;
  }
}

export { EnvConfigValidator };
