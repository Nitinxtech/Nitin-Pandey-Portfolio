import { z } from "zod";

/**
 * Validated environment variables. Import this instead of reading
 * `process.env` directly so that a missing/misshapen var fails fast with a
 * clear message instead of causing a confusing runtime bug later.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  // Resend (required for the contact form to actually send mail in production).
  RESEND_API_KEY: z.string().min(1).optional(),
  CONTACT_TO_EMAIL: z.string().email().optional(),
  CONTACT_FROM_EMAIL: z.string().email().optional(),
  // Optional distributed rate limiting. Falls back to an in-memory limiter
  // (per server instance) when these are not set.
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  // Used for absolute URLs in metadata, sitemap and robots.
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  // Blank lines like `KEY=` (copied from .env.example) count as unset.
  const read = (key: string): string | undefined => process.env[key]?.trim() || undefined;
  const parsed = envSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    RESEND_API_KEY: read("RESEND_API_KEY"),
    CONTACT_TO_EMAIL: read("CONTACT_TO_EMAIL"),
    CONTACT_FROM_EMAIL: read("CONTACT_FROM_EMAIL"),
    UPSTASH_REDIS_REST_URL: read("UPSTASH_REDIS_REST_URL"),
    UPSTASH_REDIS_REST_TOKEN: read("UPSTASH_REDIS_REST_TOKEN"),
    NEXT_PUBLIC_SITE_URL: read("NEXT_PUBLIC_SITE_URL"),
  });

  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment variables:\n${issues}`);
  }

  return parsed.data;
}

export const env = loadEnv();

/** True when Resend is configured well enough to actually send mail. */
export const emailIsConfigured = Boolean(
  env.RESEND_API_KEY && env.CONTACT_TO_EMAIL && env.CONTACT_FROM_EMAIL
);

/** True when Upstash Redis is configured for distributed rate limiting. */
export const redisIsConfigured = Boolean(
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
);
