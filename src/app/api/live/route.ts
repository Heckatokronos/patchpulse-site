import { NextRequest, NextResponse } from "next/server";
import { getPublicOverview } from "@/entities/bot/server";
import { checkRateLimit } from "@/shared/lib/rate-limit";

export const dynamic = "force-dynamic";

function extractClientKey(req: NextRequest): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded.slice(0, 64);
  return "anonymous";
}

export async function GET(req: NextRequest) {
  const key = extractClientKey(req);
  const limit = checkRateLimit(key);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSecs),
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }

  const overview = await getPublicOverview(false);
  return NextResponse.json(overview, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=15, s-maxage=30",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
