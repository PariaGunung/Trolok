import { AppError } from "@/lib/api-response";

/**
 * Rate limiter fixed-window di memori proses.
 * Batasan: hitungan hilang saat restart dan tidak dibagi antar instance.
 * Untuk deployment serverless/multi-instance, ganti dengan store bersama (mis. Redis).
 */
const buckets = new Map<string, { count: number; resetAt: number }>();
const MAX_KEYS = 10_000;

export function assertRateLimit(
  key: string,
  limit: number,
  windowMs: number
): void {
  const now = Date.now();

  if (buckets.size >= MAX_KEYS) {
    for (const [k, v] of buckets) {
      if (v.resetAt <= now) buckets.delete(k);
    }
    const oldest = buckets.keys().next().value;
    if (buckets.size >= MAX_KEYS && oldest !== undefined) buckets.delete(oldest);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    throw new AppError(
      429,
      "RATE_LIMITED",
      "Terlalu banyak permintaan. Coba lagi beberapa menit lagi."
    );
  }
}

/** Header ini hanya bisa dipercaya bila aplikasi berada di belakang reverse proxy. */
export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
