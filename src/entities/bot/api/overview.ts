import "server-only";
import { asRecord, clampInt, clampString, safeHttpUrl, safeImageUrl } from "@/shared";
import type { Locale } from "@/shared/lib/i18n";
import type {
  NewsCategory,
  PublicArticle,
  PublicChangelogEntry,
  PublicClashEvent,
  PublicOverview,
  PublicRotation,
  PublicStatusAlert,
} from "../model/types";

const DEFAULT_CACHE_TTL_SECS = 60;
const FETCH_TIMEOUT_MS = 1200;
const MAX_RESPONSE_BYTES = 256 * 1024;

interface CacheEntry {
  data: PublicOverview;
  expiresAtMs: number;
}

const cachedByLocale = new Map<Locale, CacheEntry>();
const inFlightByLocale = new Map<Locale, Promise<PublicOverview>>();

function isLoopbackUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host === "127.0.0.1" || host === "localhost" || host === "::1" || host === "[::1]";
  } catch {
    return false;
  }
}

function parseCategory(raw: unknown): NewsCategory {
  if (raw === "patch_notes" || raw === "dev_blog" || raw === "general") return raw;
  return "general";
}

function parseArticleList(raw: unknown): PublicArticle[] {
  if (!Array.isArray(raw)) return [];
  const out: PublicArticle[] = [];
  for (const item of raw.slice(0, 3)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const title = clampString(rec.title, 240).trim();
    const url = safeHttpUrl(rec.url);
    if (!title || !url) continue;
    out.push({
      category: parseCategory(rec.category),
      title,
      description: clampString(rec.description, 2600),
      full_description: clampString(rec.full_description, 4000),
      url,
      image_url: safeImageUrl(rec.image_url),
    });
  }
  return out;
}

function parseAlerts(raw: unknown, locale: Locale): PublicStatusAlert[] {
  if (!Array.isArray(raw)) return [];
  const defaultStatusUrl =
    locale === "ru"
      ? "https://status.riotgames.com/lol?region=ru&locale=ru_RU"
      : "https://status.riotgames.com/lol?region=ru&locale=en_US";
  const out: PublicStatusAlert[] = [];
  for (const item of raw.slice(0, 5)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const title = clampString(rec.title, 200).trim();
    if (!title) continue;
    out.push({
      severity: rec.severity === "maintenance" ? "maintenance" : "incident",
      title,
      description: clampString(rec.description, 2000),
      status_url: safeHttpUrl(rec.status_url) ?? defaultStatusUrl,
    });
  }
  return out;
}

function parseRotation(raw: unknown): PublicRotation | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const free = Array.isArray(rec.free_champions)
    ? rec.free_champions
        .filter((s): s is string => typeof s === "string")
        .map((s) => clampString(s, 48).trim())
        .filter(Boolean)
        .slice(0, 40)
    : [];
  const newPlayers = Array.isArray(rec.new_player_champions)
    ? rec.new_player_champions
        .filter((s): s is string => typeof s === "string")
        .map((s) => clampString(s, 48).trim())
        .filter(Boolean)
        .slice(0, 40)
    : [];
  if (free.length === 0 && newPlayers.length === 0) return null;
  return {
    free_champions: free,
    new_player_champions: newPlayers,
    max_new_player_level:
      typeof rec.max_new_player_level === "number" && Number.isFinite(rec.max_new_player_level)
        ? clampInt(rec.max_new_player_level, 1, 100, 10)
        : null,
    updated_at_unix: clampInt(rec.updated_at_unix, 0, 9_999_999_999, Math.floor(Date.now() / 1000)),
  };
}

function parseClash(raw: unknown): PublicClashEvent[] {
  if (!Array.isArray(raw)) return [];
  const out: PublicClashEvent[] = [];
  for (const item of raw.slice(0, 5)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const title = clampString(rec.cup_title, 160).trim();
    const start = clampInt(rec.start_unix, 0, 9_999_999_999, 0);
    if (!title || start === 0) continue;
    out.push({
      cup_title: title,
      registration_unix: clampInt(rec.registration_unix, 0, 9_999_999_999, start),
      start_unix: start,
    });
  }
  return out;
}

function parseChangelog(raw: unknown): PublicChangelogEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: PublicChangelogEntry[] = [];
  for (const item of raw.slice(0, 12)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const title = clampString(rec.title, 180).trim();
    if (!title) continue;
    const paragraphs = Array.isArray(rec.paragraphs)
      ? rec.paragraphs
          .filter((p): p is string => typeof p === "string")
          .map((p) => clampString(p, 600).trim())
          .filter(Boolean)
          .slice(0, 4)
      : [];
    out.push({
      version: clampString(rec.version, 24).trim(),
      date: clampString(rec.date, 40).trim(),
      tag: clampString(rec.tag, 80).trim(),
      title,
      paragraphs,
    });
  }
  return out;
}

function parseOverviewPayload(raw: unknown, locale: Locale): PublicOverview | null {
  const root = asRecord(raw);
  if (!root) return null;
  const botRec = asRecord(root.bot);
  const statusRec = asRecord(root.status);
  const newsRec = asRecord(root.news);
  if (!botRec) return null;

  const platform = clampString(botRec.riot_platform, 16, "ru").toLowerCase();

  return {
    source: "live",
    fetched_at_unix: Math.floor(Date.now() / 1000),
    bot: {
      version: clampString(botRec.version, 24, "0.7.0"),
      uptime_secs: clampInt(botRec.uptime_secs, 0, 1_000_000_000, 0),
      guilds_count: clampInt(botRec.guilds_count, 0, 1_000_000, 0),
      poll_cycles: clampInt(botRec.poll_cycles, 0, 1_000_000_000, 0),
      poll_errors: clampInt(botRec.poll_errors, 0, 1_000_000_000, 0),
      last_poll_unix:
        typeof botRec.last_poll_unix === "number" && Number.isFinite(botRec.last_poll_unix)
          ? clampInt(botRec.last_poll_unix, 0, 9_999_999_999, 0)
          : null,
      riot_platform: platform,
      riot_key_ok: Boolean(botRec.riot_key_ok),
      deadlock_checked: Boolean(botRec.deadlock_checked),
      deadlock_rss_ok: Boolean(botRec.deadlock_rss_ok),
      deadlock_steam_ok: Boolean(botRec.deadlock_steam_ok),
    },
    status: {
      platform: clampString(statusRec?.platform, 16, platform).toLowerCase(),
      alerts: parseAlerts(statusRec?.alerts, locale),
      updated_at_unix:
        typeof statusRec?.updated_at_unix === "number" &&
        Number.isFinite(statusRec.updated_at_unix)
          ? clampInt(statusRec.updated_at_unix, 0, 9_999_999_999, 0)
          : null,
    },
    rotation: parseRotation(root.rotation),
    clash: parseClash(root.clash),
    news: {
      lol: parseArticleList(newsRec?.lol),
      deadlock: parseArticleList(newsRec?.deadlock),
      cs2: parseArticleList(newsRec?.cs2),
      dota2: parseArticleList(newsRec?.dota2),
      overwatch2: parseArticleList(newsRec?.overwatch2),
      valorant: parseArticleList(newsRec?.valorant),
    },
    changelog: parseChangelog(root.changelog),
  };
}

function buildFallbackOverview(locale: Locale): PublicOverview {
  const now = Math.floor(Date.now() / 1000);
  const isRu = locale === "ru";
  return {
    source: "fallback",
    fetched_at_unix: now,
    bot: {
      version: "0.7.0",
      uptime_secs: 0,
      guilds_count: 2,
      poll_cycles: 0,
      poll_errors: 0,
      last_poll_unix: null,
      riot_platform: "ru",
      riot_key_ok: true,
      deadlock_checked: true,
      deadlock_rss_ok: true,
      deadlock_steam_ok: true,
    },
    status: {
      platform: "ru",
      alerts: [],
      updated_at_unix: now,
    },
    rotation: isRu
      ? {
          free_champions: [
            "Ёнэ", "Ари", "Бел'Вет", "Вай", "Варус", "Вел'Коз", "Виктор", "Вуконг",
            "Гекарим", "Джинкс", "Жанна", "Зиггс", "Карма", "Картус", "Клед", "Милио",
            "Насус", "Синдра", "Твич", "Ясуо",
          ],
          new_player_champions: [
            "Вай", "Виктор", "Джинкс", "Диана", "Зиггс", "Кай'Са", "Кейтлин", "Леона",
            "Мальфит", "Мордекайзер", "Пантеон", "Раммус", "Седжуани", "Сетт", "Синдра",
            "Сона", "Талон", "Тимо", "Тристана", "Юми",
          ],
          max_new_player_level: 10,
          updated_at_unix: now,
        }
      : {
          free_champions: [
            "Ahri", "Bel'Veth", "Hecarim", "Janna", "Jinx", "Karma", "Karthus", "Kled",
            "Milio", "Nasus", "Syndra", "Twitch", "Varus", "Vel'Koz", "Vi", "Viktor",
            "Wukong", "Yasuo", "Yone", "Ziggs",
          ],
          new_player_champions: [
            "Caitlyn", "Diana", "Jinx", "Kai'Sa", "Leona", "Malphite", "Mordekaiser", "Pantheon",
            "Rammus", "Sejuani", "Sett", "Sona", "Syndra", "Talon", "Teemo", "Tristana",
            "Vi", "Viktor", "Yuumi", "Ziggs",
          ],
          max_new_player_level: 10,
          updated_at_unix: now,
        },
    clash: [],
    news: {
      deadlock: [
        {
          category: "patch_notes",
          title: "Minor Update - 11-27-2026",
          description: [
            "**Apollo**",
            "- Riposte - Now procs on melee hits",
            "- Riposte - Cooldown reduced from 22s to 20s",
            "",
            "**Baba**",
            "- Base bullet resistance increased from -7% to -4%",
            "- Threadsap - Cooldown reduced from 28s to 26s",
          ].join("\n"),
          full_description: [
            "**Apollo**",
            "- Riposte - Now procs on melee hits",
            "- Riposte - Cooldown reduced from 22s to 20s",
            "- Riposte - T2 debuff duration increased from +1s to +1.25s",
            "",
            "**Baba**",
            "- Base bullet resistance increased from -7% to -4%",
            "- Threadsap - Cooldown reduced from 28s to 26s",
            "- Granny Long Legs - Heavy Melee now takes 0.1s less time to play out",
            "- Feed The Birds - T1 increased from +4m Cast Range to +5m",
          ].join("\n"),
          url: "https://store.steampowered.com/news/app/1422450",
          image_url: null,
        },
      ],
      lol: [
        isRu
          ? {
              category: "patch_notes",
              title: "Список изменений обновления LoL",
              description:
                "Демо-режим: задайте BOT_API_TOKEN в .env, чтобы отображать живые патчи League of Legends.",
              full_description:
                "Демо-режим: задайте BOT_API_TOKEN в .env, чтобы отображать живые патчи League of Legends.",
              url: "https://www.leagueoflegends.com/ru-ru/news/",
              image_url: null,
            }
          : {
              category: "patch_notes",
              title: "League of Legends Patch Notes",
              description:
                "Demo mode: set BOT_API_TOKEN in .env to stream live League of Legends patch notes from the bot.",
              full_description:
                "Demo mode: set BOT_API_TOKEN in .env to stream live League of Legends patch notes from the bot.",
              url: "https://www.leagueoflegends.com/en-us/news/",
              image_url: null,
            },
      ],
      cs2: [
        {
          category: "patch_notes",
          title: "Counter-Strike 2 Release Notes",
          description: isRu
            ? "### MAPS\n- Демо-режим: задайте BOT_API_TOKEN в .env для живых патчей CS2."
            : "### MAPS\n- Demo mode: set BOT_API_TOKEN in .env to stream live CS2 release notes.",
          full_description: isRu
            ? "### MAPS\n- Демо-режим: задайте BOT_API_TOKEN в .env для живых патчей CS2."
            : "### MAPS\n- Demo mode: set BOT_API_TOKEN in .env to stream live CS2 release notes.",
          url: "https://store.steampowered.com/news/app/730",
          image_url: null,
        },
      ],
      dota2: [
        {
          category: "patch_notes",
          title: "Dota 2 Gameplay Update",
          description: isRu
            ? "### GENERAL\n- Демо-режим: задайте BOT_API_TOKEN в .env для живых патчей Dota 2."
            : "### GENERAL\n- Demo mode: set BOT_API_TOKEN in .env to stream live Dota 2 patch notes.",
          full_description: isRu
            ? "### GENERAL\n- Демо-режим: задайте BOT_API_TOKEN в .env для живых патчей Dota 2."
            : "### GENERAL\n- Demo mode: set BOT_API_TOKEN in .env to stream live Dota 2 patch notes.",
          url: "https://store.steampowered.com/news/app/570",
          image_url: null,
        },
      ],
      overwatch2: [
        {
          category: "patch_notes",
          title: "Overwatch Retail Patch Notes",
          description: isRu
            ? "Демо-режим: задайте BOT_API_TOKEN в .env для живых патчноутов Overwatch 2 с Blizzard и Steam."
            : "Demo mode: set BOT_API_TOKEN in .env to stream live Overwatch 2 patch notes from Blizzard and Steam.",
          full_description: isRu
            ? "Демо-режим: задайте BOT_API_TOKEN в .env для живых патчноутов Overwatch 2 с Blizzard и Steam."
            : "Demo mode: set BOT_API_TOKEN in .env to stream live Overwatch 2 patch notes from Blizzard and Steam.",
          url: isRu
            ? "https://overwatch.blizzard.com/ru-ru/news/patch-notes/"
            : "https://overwatch.blizzard.com/en-us/news/patch-notes/",
          image_url: null,
        },
      ],
      valorant: [
        {
          category: "patch_notes",
          title: isRu ? "Список изменений VALORANT" : "VALORANT Patch Notes",
          description: isRu
            ? "Демо-режим: задайте BOT_API_TOKEN в .env для живых новостей и патчей VALORANT."
            : "Demo mode: set BOT_API_TOKEN in .env to stream live VALORANT news and patch notes.",
          full_description: isRu
            ? "Демо-режим: задайте BOT_API_TOKEN в .env для живых новостей и патчей VALORANT."
            : "Demo mode: set BOT_API_TOKEN in .env to stream live VALORANT news and patch notes.",
          url: isRu
            ? "https://playvalorant.com/ru-ru/news/"
            : "https://playvalorant.com/en-us/news/",
          image_url: null,
        },
      ],
    },
    changelog: [],
  };
}

async function fetchFromLocalBot(locale: Locale): Promise<PublicOverview> {
  const baseUrl = (process.env.BOT_API_URL ?? "http://127.0.0.1:8766").trim().replace(/\/+$/, "");
  const token = (process.env.BOT_API_TOKEN ?? "").trim();
  const cached = cachedByLocale.get(locale)?.data;

  if (!token || !isLoopbackUrl(baseUrl)) {
    return buildFallbackOverview(locale);
  }

  try {
    const resp = await fetch(`${baseUrl}/api/v1/public/overview?locale=${locale}`, {
      method: "GET",
      headers: {
        "X-Internal-Token": token,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!resp.ok) return cached ?? buildFallbackOverview(locale);

    const contentLength = Number(resp.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_RESPONSE_BYTES) {
      return cached ?? buildFallbackOverview(locale);
    }

    const rawText = await resp.text();
    if (rawText.length > MAX_RESPONSE_BYTES) {
      return cached ?? buildFallbackOverview(locale);
    }

    const validated = parseOverviewPayload(JSON.parse(rawText) as unknown, locale);
    return validated ?? cached ?? buildFallbackOverview(locale);
  } catch {
    return cached ?? buildFallbackOverview(locale);
  }
}

function startRefresh(locale: Locale, ttlSecs: number): Promise<PublicOverview> {
  const existing = inFlightByLocale.get(locale);
  if (existing) return existing;

  const promise = fetchFromLocalBot(locale)
    .then((data) => {
      cachedByLocale.set(locale, { data, expiresAtMs: Date.now() + ttlSecs * 1000 });
      return data;
    })
    .finally(() => {
      inFlightByLocale.delete(locale);
    });

  inFlightByLocale.set(locale, promise);
  return promise;
}

export async function getPublicOverview(
  locale: Locale = "en",
  forceRefresh = false,
): Promise<PublicOverview> {
  const ttlSecs = Math.max(
    5,
    Math.min(
      300,
      Number.parseInt(process.env.BOT_CACHE_TTL_SECS ?? "", 10) || DEFAULT_CACHE_TTL_SECS,
    ),
  );
  const nowMs = Date.now();
  const cached = cachedByLocale.get(locale);

  if (!forceRefresh && cached) {
    if (cached.expiresAtMs > nowMs) {
      return cached.data;
    }
    // Stale-While-Revalidate: return cached data in 0ms and refresh asynchronously
    void startRefresh(locale, ttlSecs);
    return cached.data;
  }

  return startRefresh(locale, ttlSecs);
}
