import { env, redisIsConfigured } from "./env";

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  limit: number;
  resetAt: number;
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;

/** In-memory fallback: fine for a single server instance / local dev. */
class MemoryLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();

  async check(key: string): Promise<RateLimitResult> {
    const now = Date.now();
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      const resetAt = now + WINDOW_MS;
      this.hits.set(key, { count: 1, resetAt });
      this.sweep(now);
      return { ok: true, remaining: MAX_REQUESTS - 1, limit: MAX_REQUESTS, resetAt };
    }
    entry.count += 1;
    const ok = entry.count <= MAX_REQUESTS;
    return {
      ok,
      remaining: Math.max(0, MAX_REQUESTS - entry.count),
      limit: MAX_REQUESTS,
      resetAt: entry.resetAt,
    };
  }

  private sweep(now: number) {
    if (this.hits.size < 500) return;
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
  }
}

const memoryLimiter = new MemoryLimiter();

let upstashLimiter: {
  limit: (
    key: string
  ) => Promise<{ success: boolean; remaining: number; limit: number; reset: number }>;
} | null = null;

async function getUpstashLimiter() {
  if (upstashLimiter) return upstashLimiter;
  const { Ratelimit } = await import("@upstash/ratelimit");
  const { Redis } = await import("@upstash/redis");
  const redis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL!,
    token: env.UPSTASH_REDIS_REST_TOKEN!,
  });
  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(MAX_REQUESTS, "60 s"),
    prefix: "portfolio:contact",
  });
  upstashLimiter = {
    limit: (key: string) => ratelimit.limit(key),
  };
  return upstashLimiter;
}

/**
 * Rate limit by an identifying key (normally the visitor's IP address).
 * Uses Upstash Redis when configured so limits hold across serverless
 * instances; otherwise falls back to an in-memory limiter.
 */
export async function rateLimit(key: string): Promise<RateLimitResult> {
  if (redisIsConfigured) {
    const limiter = await getUpstashLimiter();
    const result = await limiter.limit(key);
    return {
      ok: result.success,
      remaining: result.remaining,
      limit: result.limit,
      resetAt: result.reset,
    };
  }
  return memoryLimiter.check(key);
}
