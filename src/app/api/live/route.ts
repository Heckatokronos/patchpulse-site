import { NextRequest, NextResponse } from "next/server";
import { getPublicOverview } from "@/entities/bot/server";
import type { Locale } from "@/shared/lib/i18n";
import { detectServerLocale } from "@/shared/lib/i18n/server";
import { checkRateLimit } from "@/shared/lib/rate-limit";
import { extractClientKey, rateLimitJsonResponse } from "@/shared/lib/server/http";

export const dynamic = "force-dynamic";

function parseLocaleParam(raw: string | null): Locale | null {
  if (raw === "ru" || raw === "en") return raw;
  return null;
}

export async function GET(req: NextRequest) {
  const limit = checkRateLimit(extractClientKey(req));
  if (!limit.allowed) {
    return rateLimitJsonResponse(limit.retryAfterSecs);
  }

  const locale =
    parseLocaleParam(req.nextUrl.searchParams.get("locale")) ?? (await detectServerLocale());
  const overview = await getPublicOverview(locale, false);
  return NextResponse.json(overview, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=15, s-maxage=30",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
