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

  const explicitLocale = parseLocaleParam(req.nextUrl.searchParams.get("locale"));
  const waitIfExpired = req.nextUrl.searchParams.get("fresh") === "1";
  const locale = explicitLocale ?? (await detectServerLocale());
  const overview = await getPublicOverview(locale, waitIfExpired);

  // Публично кэшируем только однозначные URL с явным ?locale=, живыми данными и не-stale ответом
  const cacheControl =
    explicitLocale && !waitIfExpired && overview.source === "live" && !overview.stale
      ? "public, max-age=15, s-maxage=30"
      : "private, no-store";

  return NextResponse.json(overview, {
    status: 200,
    headers: {
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
