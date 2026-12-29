import { AppError } from "./api-response";

interface BucketEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  message?: string;
}

const MAX_BUCKET_ENTRIES = 5000;
const globalForRateLimit = globalThis as unknown as {
  trolokRateLimitBuckets: Map<string, BucketEntry> | undefined;
};

const buckets: Map<string, BucketEntry> =
  globalForRateLimit.trolokRateLimitBuckets ?? new Map<string, BucketEntry>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.trolokRateLimitBuckets = buckets;
}

function pruneExpired(now: number): void {
  if (buckets.size < MAX_BUCKET_ENTRIES) {
    return;
  }
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
  // Hard cap safeguard if all entries are still active under an attack spike
  if (buckets.size >= MAX_BUCKET_ENTRIES) {
    const excess = buckets.size - Math.floor(MAX_BUCKET_ENTRIES * 0.75);
    let removed = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first && first.length <= 64) {
      return first;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) {
    return realIp;
  }
  return "local";
}

/**
 * Single-instance in-memory sliding-window rate limiter.
 * For multi-instance production deployments, replace with Redis or edge/proxy limiting.
 */
export function enforceRateLimit(
  key: string,
  config: RateLimitConfig
): { remaining: number; resetAt: number } {
  const now = Date.now();
  pruneExpired(now);

  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    const nextEntry: BucketEntry = {
      count: 1,
      resetAt: now + config.windowMs,
    };
    buckets.set(key, nextEntry);
    return {
      remaining: Math.max(0, config.maxRequests - 1),
      resetAt: nextEntry.resetAt,
    };
  }

  if (current.count >= config.maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((current.resetAt - now) / 1000)
    );
    throw new AppError(
      429,
      "RATE_LIMITED",
      config.message ??
        `Terlalu banyak permintaan. Silakan coba lagi dalam ${retryAfterSeconds} detik.`,
      { retryAfterSeconds }
    );
  }

  current.count += 1;
  return {
    remaining: Math.max(0, config.maxRequests - current.count),
    resetAt: current.resetAt,
  };
}
