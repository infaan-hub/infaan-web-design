import { NextRequest, NextResponse } from "next/server";

// Best-effort in-memory rate limiting. On Vercel each function instance has
// its own buckets, so this throttles abuse per instance (still effective
// against credential stuffing from a single source) without extra infra.
// Skipped entirely under NODE_ENV=test so the Vitest suites stay stable.

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for") || "";
  return forwarded.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfter: number } {
  if (process.env.NODE_ENV === "test") return { ok: true, retryAfter: 0 };
  const now = Date.now();
  if (buckets.size > 10000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  return { ok: true, retryAfter: 0 };
}

/** Returns a 429 response when the bucket is exhausted, else null. */
export function guardRateLimit(
  req: NextRequest,
  name: string,
  limit: number,
  windowMs: number
): NextResponse | null {
  const result = checkRateLimit(`${name}:${clientIp(req)}`, limit, windowMs);
  if (result.ok) return null;
  return NextResponse.json(
    { detail: "Too many attempts. Please try again later." },
    { status: 429, headers: { "Retry-After": String(result.retryAfter) } }
  );
}
