import "server-only";

interface Bucket {
  count: number;
  resetAtMs: number;
}

const MAX_TRACKED_KEYS = 2000;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;

const buckets = new Map<string, Bucket>();

export function checkRateLimit(
  clientKey: string,
  maxRequests = MAX_REQUESTS_PER_WINDOW,
): { allowed: boolean; retryAfterSecs: number } {
  const now = Date.now();
  const effectiveLimit = Math.max(1, Math.trunc(maxRequests));

  if (buckets.size >= MAX_TRACKED_KEYS) {
    for (const [k, b] of buckets) {
      if (b.resetAtMs <= now) {
        buckets.delete(k);
      }
    }
    if (buckets.size >= MAX_TRACKED_KEYS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey !== undefined) {
        buckets.delete(oldestKey);
      }
    }
  }

  const existing = buckets.get(clientKey);
  if (!existing || existing.resetAtMs <= now) {
    buckets.set(clientKey, { count: 1, resetAtMs: now + WINDOW_MS });
    return { allowed: true, retryAfterSecs: 0 };
  }

  if (existing.count >= effectiveLimit) {
    const retryAfterSecs = Math.max(1, Math.ceil((existing.resetAtMs - now) / 1000));
    return { allowed: false, retryAfterSecs };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSecs: 0 };
}
