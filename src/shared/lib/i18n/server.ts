import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import type { Locale } from "./types";

const RU_LANG_PREFIXES = ["ru", "be", "uk", "kk"];

function detectFromAcceptLanguage(headerVal: string | null): Locale {
  if (!headerVal) return "ru";
  const parts = headerVal
    .split(",")
    .map((segment) => {
      const [langPart, ...params] = segment.trim().toLowerCase().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
      return { lang: langPart?.trim() ?? "", q: Number.isFinite(q) ? q : 0 };
    })
    .filter((entry) => entry.lang.length > 0 && entry.q > 0)
    .sort((a, b) => b.q - a.q);

  for (const item of parts) {
    const base = item.lang.split("-")[0] ?? "";
    if (RU_LANG_PREFIXES.includes(base)) return "ru";
    if (base === "en") return "en";
  }
  return parts.length > 0 ? "en" : "ru";
}

export const detectServerLocale = cache(async (): Promise<Locale> => {
  try {
    const cookieStore = await cookies();
    const saved = cookieStore.get("pp-locale")?.value;
    if (saved === "ru" || saved === "en") return saved;

    const hdrs = await headers();
    return detectFromAcceptLanguage(hdrs.get("accept-language"));
  } catch {
    return "ru";
  }
});
