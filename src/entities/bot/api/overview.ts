import "server-only";
import {
  APP_FALLBACK_VERSION,
  asRecord,
  clampInt,
  clampString,
  GAME_KEYS,
  safeHttpUrl,
  safeImageUrl,
  type GameKey,
} from "@/shared";
import type { Locale } from "@/shared/lib/i18n";
import { isLoopbackUrl, readResponseBytesBounded } from "@/shared/lib/server/http";
import type {
  NewsCategory,
  PublicArticle,
  PublicChallengeSummary,
  PublicChangelogEntry,
  PublicClashEvent,
  PublicLolProfile,
  PublicOverview,
  PublicRankedEntry,
  PublicRecentForm,
  PublicRecentMatch,
  PublicRotation,
  PublicStatusAlert,
  PublicTopChampion,
} from "../model/types";

const DEFAULT_CACHE_TTL_SECS = 60;
const ERROR_FALLBACK_TTL_SECS = 5;
const MAX_STALE_AGE_MS = 15 * 60 * 1000;
const FETCH_TIMEOUT_MS = 1200;
const MAX_RESPONSE_BYTES = 256 * 1024;

interface CacheEntry {
  data: PublicOverview;
  lastSuccessAtMs: number;
  expiresAtMs: number;
}

interface OverviewStore {
  cachedByLocale: Map<Locale, CacheEntry>;
  inFlightByLocale: Map<Locale, Promise<PublicOverview>>;
}

const OVERVIEW_STORE_KEY = Symbol.for("patchpulse.overviewStore.v1");

function getOverviewStore(): OverviewStore {
  const g = globalThis as unknown as Record<symbol, OverviewStore | undefined>;
  let store = g[OVERVIEW_STORE_KEY];
  if (!store) {
    store = {
      cachedByLocale: new Map<Locale, CacheEntry>(),
      inFlightByLocale: new Map<Locale, Promise<PublicOverview>>(),
    };
    g[OVERVIEW_STORE_KEY] = store;
  }
  return store;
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
    const description = clampString(rec.description, 2600);
    const fullDescription = clampString(rec.full_description, 4000) || description;
    out.push({
      category: parseCategory(rec.category),
      title,
      description,
      full_description: fullDescription,
      url,
      image_url: safeImageUrl(rec.image_url),
    });
  }
  return out;
}

function parseAlerts(raw: unknown, locale: Locale, platform: string): PublicStatusAlert[] {
  if (!Array.isArray(raw)) return [];
  const encodedPlatform = encodeURIComponent(platform || "ru");
  const defaultStatusUrl =
    locale === "ru"
      ? `https://status.riotgames.com/lol?region=${encodedPlatform}&locale=ru_RU`
      : `https://status.riotgames.com/lol?region=${encodedPlatform}&locale=en_US`;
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

function parseRankedEntry(raw: unknown): PublicRankedEntry | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const label = clampString(rec.label, 48).trim();
  if (!label) return null;
  return {
    tier: clampString(rec.tier, 24).trim().toUpperCase(),
    division: clampString(rec.division, 8).trim(),
    label,
    emoji: clampString(rec.emoji, 8).trim() || "🎮",
    lp: clampInt(rec.lp, -100, 10_000, 0),
    wins: clampInt(rec.wins, 0, 100_000, 0),
    losses: clampInt(rec.losses, 0, 100_000, 0),
    winrate_pct: clampInt(rec.winrate_pct, 0, 100, 0),
    hot_streak: Boolean(rec.hot_streak),
  };
}

function parseChallengeSummary(raw: unknown): PublicChallengeSummary | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const label = clampString(rec.label, 32).trim();
  const current = clampInt(rec.current, 0, 10_000_000, 0);
  if (!label || current <= 0) return null;
  return {
    level: clampString(rec.level, 24).trim().toUpperCase(),
    label,
    emoji: clampString(rec.emoji, 8).trim() || "🏅",
    current,
  };
}

function clampFloat(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

function parseRecentForm(raw: unknown): PublicRecentForm | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const games = clampInt(rec.games, 0, 100, 0);
  if (games <= 0) return null;
  return {
    games,
    wins: clampInt(rec.wins, 0, games, 0),
    losses: clampInt(rec.losses, 0, games, 0),
    winrate_pct: clampInt(rec.winrate_pct, 0, 100, 0),
    avg_kills: clampFloat(rec.avg_kills, 0, 200, 0),
    avg_deaths: clampFloat(rec.avg_deaths, 0, 200, 0),
    avg_assists: clampFloat(rec.avg_assists, 0, 200, 0),
    kda_ratio: clampFloat(rec.kda_ratio, 0, 200, 0),
    avg_dpm: clampInt(rec.avg_dpm, 0, 50_000, 0),
    avg_cs_per_min: clampFloat(rec.avg_cs_per_min, 0, 50, 0),
    avg_kp_pct: clampInt(rec.avg_kp_pct, 0, 100, 0),
    avg_vision: clampFloat(rec.avg_vision, 0, 500, 0),
    main_role_label:
      typeof rec.main_role_label === "string" && rec.main_role_label.trim()
        ? clampString(rec.main_role_label, 32).trim()
        : null,
  };
}

function parseRecentMatches(raw: unknown): PublicRecentMatch[] {
  if (!Array.isArray(raw)) return [];
  const out: PublicRecentMatch[] = [];
  for (const item of raw.slice(0, 5)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const championName = clampString(rec.champion_name, 48).trim();
    if (!championName) continue;
    out.push({
      queue_label: clampString(rec.queue_label, 32, "Normal").trim(),
      champion_name: championName,
      champion_icon_url: safeImageUrl(rec.champion_icon_url),
      win: Boolean(rec.win),
      remake: Boolean(rec.remake),
      kills: clampInt(rec.kills, 0, 200, 0),
      deaths: clampInt(rec.deaths, 0, 200, 0),
      assists: clampInt(rec.assists, 0, 200, 0),
      kda_ratio: clampFloat(rec.kda_ratio, 0, 200, 0),
      cs_per_min: clampFloat(rec.cs_per_min, 0, 50, 0),
      dpm: clampInt(rec.dpm, 0, 50_000, 0),
      kp_pct: clampInt(rec.kp_pct, 0, 100, 0),
      duration_secs: clampInt(rec.duration_secs, 0, 36_000, 0),
      end_unix: clampInt(rec.end_unix, 0, 9_999_999_999, 0),
    });
  }
  return out;
}

function parseFeaturedProfile(raw: unknown): PublicLolProfile | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const gameName = clampString(rec.game_name, 40).trim();
  const tagLine = clampString(rec.tag_line, 16).trim();
  if (!gameName || !tagLine) return null;

  const region = clampString(rec.region, 12, "RU").trim().toUpperCase();
  const rawColor = typeof rec.accent_color === "string" ? rec.accent_color.trim() : "";
  const accentColor = /^#[0-9a-fA-F]{6}$/.test(rawColor) ? rawColor : "#0ac8b9";

  const topChampions: PublicTopChampion[] = [];
  if (Array.isArray(rec.top_champions)) {
    for (const item of rec.top_champions.slice(0, 4)) {
      const c = asRecord(item);
      if (!c) continue;
      const name = clampString(c.name, 48).trim();
      if (!name) continue;
      topChampions.push({
        name,
        level: clampInt(c.level, 1, 10_000, 1),
        points: clampInt(c.points, 0, 1_000_000_000, 0),
        last_play_unix: isFiniteNumber(c.last_play_unix)
          ? clampInt(c.last_play_unix, 0, 9_999_999_999, 0)
          : null,
        icon_url: safeImageUrl(c.icon_url),
      });
    }
  }

  const encodedId = `${encodeURIComponent(gameName)}-${encodeURIComponent(tagLine)}`;
  const regionSlug = region.toLowerCase();

  return {
    game_name: gameName,
    tag_line: tagLine,
    region,
    accent_color: accentColor,
    summoner_level: clampInt(rec.summoner_level, 0, 100_000, 0),
    profile_icon_url: safeImageUrl(rec.profile_icon_url),
    splash_url: safeImageUrl(rec.splash_url),
    solo_rank: parseRankedEntry(rec.solo_rank),
    flex_rank: parseRankedEntry(rec.flex_rank),
    total_mastery_score: isFiniteNumber(rec.total_mastery_score)
      ? clampInt(rec.total_mastery_score, 0, 1_000_000, 0)
      : null,
    challenges: parseChallengeSummary(rec.challenges),
    recent_form: parseRecentForm(rec.recent_form),
    recent_matches: parseRecentMatches(rec.recent_matches),
    top_champions: topChampions,
    dpm_url: safeHttpUrl(rec.dpm_url) ?? `https://dpm.lol/${encodedId}`,
    log_url:
      safeHttpUrl(rec.log_url) ??
      `https://www.leagueofgraphs.com/summoner/${encodeURIComponent(regionSlug)}/${encodedId}`,
    fetched_at_unix: clampInt(rec.fetched_at_unix, 0, 9_999_999_999, Math.floor(Date.now() / 1000)),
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

function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function parseOverviewPayload(raw: unknown, locale: Locale): PublicOverview | null {
  const root = asRecord(raw);
  if (!root) return null;
  const botRec = asRecord(root.bot);
  const statusRec = asRecord(root.status);
  const newsRec = asRecord(root.news);
  if (!botRec || !statusRec || !newsRec) return null;

  // Строгая валидация обязательных полей bot, чтобы неполный/битый ответ не считался live
  if (
    typeof botRec.version !== "string" ||
    !botRec.version.trim() ||
    !isFiniteNumber(botRec.uptime_secs) ||
    !isFiniteNumber(botRec.guilds_count) ||
    !isFiniteNumber(botRec.poll_cycles) ||
    !isFiniteNumber(botRec.poll_errors) ||
    typeof botRec.riot_platform !== "string" ||
    typeof botRec.riot_key_ok !== "boolean" ||
    typeof botRec.deadlock_checked !== "boolean" ||
    typeof botRec.deadlock_steam_ok !== "boolean"
  ) {
    return null;
  }

  const platform = clampString(botRec.riot_platform, 16, "ru").toLowerCase();
  const statusPlatform = clampString(statusRec.platform, 16, platform).toLowerCase();

  return {
    source: "live",
    stale: false,
    fetched_at_unix: Math.floor(Date.now() / 1000),
    bot: {
      version: clampString(botRec.version.trim(), 24, APP_FALLBACK_VERSION),
      uptime_secs: clampInt(botRec.uptime_secs, 0, 1_000_000_000, 0),
      guilds_count: clampInt(botRec.guilds_count, 0, 1_000_000, 0),
      poll_cycles: clampInt(botRec.poll_cycles, 0, 1_000_000_000, 0),
      poll_errors: clampInt(botRec.poll_errors, 0, 1_000_000_000, 0),
      last_poll_unix: isFiniteNumber(botRec.last_poll_unix)
        ? clampInt(botRec.last_poll_unix, 0, 9_999_999_999, 0)
        : null,
      riot_platform: platform,
      riot_key_ok: botRec.riot_key_ok,
      deadlock_checked: botRec.deadlock_checked,
      deadlock_rss_ok: Boolean(botRec.deadlock_rss_ok),
      deadlock_steam_ok: botRec.deadlock_steam_ok,
    },
    status: {
      platform: statusPlatform,
      alerts: parseAlerts(statusRec.alerts, locale, statusPlatform),
      updated_at_unix: isFiniteNumber(statusRec.updated_at_unix)
        ? clampInt(statusRec.updated_at_unix, 0, 9_999_999_999, 0)
        : null,
    },
    rotation: parseRotation(root.rotation),
    featured_profile_enabled:
      typeof root.featured_profile_enabled === "boolean"
        ? root.featured_profile_enabled
        : undefined,
    featured_profile: parseFeaturedProfile(root.featured_profile),
    clash: parseClash(root.clash),
    news: Object.fromEntries(
      GAME_KEYS.map((key) => [key, parseArticleList(newsRec[key])]),
    ) as Record<GameKey, PublicArticle[]>,
    changelog: parseChangelog(root.changelog),
  };
}

function buildFallbackOverview(locale: Locale): PublicOverview {
  const now = Math.floor(Date.now() / 1000);
  const isRu = locale === "ru";
  return {
    source: "fallback",
    stale: false,
    fetched_at_unix: now,
    bot: {
      version: APP_FALLBACK_VERSION,
      uptime_secs: 0,
      guilds_count: 2,
      poll_cycles: 0,
      poll_errors: 0,
      last_poll_unix: null,
      riot_platform: "ru",
      riot_key_ok: true,
      deadlock_checked: false,
      deadlock_rss_ok: false,
      deadlock_steam_ok: false,
    },
    status: {
      platform: "ru",
      alerts: [],
      updated_at_unix: null,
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
    featured_profile_enabled: true,
    featured_profile: {
      game_name: "AevaStyleLol",
      tag_line: "Hecka",
      region: "RU",
      accent_color: "#0ac8b9",
      summoner_level: 0,
      profile_icon_url: null,
      splash_url: null,
      solo_rank: null,
      flex_rank: null,
      total_mastery_score: null,
      challenges: null,
      recent_form: null,
      recent_matches: [],
      top_champions: [],
      dpm_url: "https://dpm.lol/AevaStyleLol-Hecka",
      log_url: "https://www.leagueofgraphs.com/summoner/ru/AevaStyleLol-Hecka",
      fetched_at_unix: now,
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

type FetchOutcome =
  | { ok: true; data: PublicOverview }
  | { ok: false; demoMode: boolean; reason: string };

async function fetchFromLocalBot(locale: Locale): Promise<FetchOutcome> {
  const baseUrl = (process.env.BOT_API_URL ?? "http://127.0.0.1:8766").trim().replace(/\/+$/, "");
  const token = (process.env.BOT_API_TOKEN ?? "").trim();

  if (!token) {
    return { ok: false, demoMode: true, reason: "no_token" };
  }
  if (!isLoopbackUrl(baseUrl)) {
    console.error("[overview] Rejected non-loopback BOT_API_URL");
    return { ok: false, demoMode: false, reason: "non_loopback" };
  }

  try {
    const resp = await fetch(`${baseUrl}/api/v1/public/overview?locale=${locale}`, {
      method: "GET",
      headers: {
        "X-Internal-Token": token,
        Accept: "application/json",
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!resp.ok) {
      console.error(`[overview] Bot API returned HTTP ${resp.status} for locale=${locale}`);
      return { ok: false, demoMode: false, reason: `http_${resp.status}` };
    }

    const bytes = await readResponseBytesBounded(resp, MAX_RESPONSE_BYTES);
    if (!bytes) {
      console.error(`[overview] Bot API response exceeded ${MAX_RESPONSE_BYTES} bytes`);
      return { ok: false, demoMode: false, reason: "payload_too_large" };
    }

    const rawText = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    const validated = parseOverviewPayload(JSON.parse(rawText) as unknown, locale);
    if (!validated) {
      console.error(`[overview] Bot API returned invalid schema for locale=${locale}`);
      return { ok: false, demoMode: false, reason: "invalid_schema" };
    }

    return { ok: true, data: validated };
  } catch (err) {
    const name = err instanceof Error ? err.name : "unknown_error";
    console.error(`[overview] Bot API fetch failed (${name}) for locale=${locale}`);
    return { ok: false, demoMode: false, reason: name };
  }
}

function startRefresh(locale: Locale, ttlSecs: number): Promise<PublicOverview> {
  const store = getOverviewStore();
  const existing = store.inFlightByLocale.get(locale);
  if (existing) return existing;

  const promise = fetchFromLocalBot(locale)
    .then((outcome) => {
      const nowMs = Date.now();
      const nextExpiresMs = nowMs + ttlSecs * 1000;
      const nextRefreshUnix = Math.floor(nextExpiresMs / 1000);

      if (outcome.ok) {
        const fresh: PublicOverview = {
          ...outcome.data,
          stale: false,
          next_refresh_unix: nextRefreshUnix,
        };
        store.cachedByLocale.set(locale, {
          data: fresh,
          lastSuccessAtMs: nowMs,
          expiresAtMs: nextExpiresMs,
        });
        return fresh;
      }

      const prev = store.cachedByLocale.get(locale);
      if (
        !outcome.demoMode &&
        prev &&
        prev.data.source === "live" &&
        nowMs - prev.lastSuccessAtMs <= MAX_STALE_AGE_MS
      ) {
        const staleData: PublicOverview = {
          ...prev.data,
          stale: true,
          next_refresh_unix: nextRefreshUnix,
        };
        store.cachedByLocale.set(locale, {
          data: staleData,
          lastSuccessAtMs: prev.lastSuccessAtMs,
          expiresAtMs: nextExpiresMs,
        });
        return staleData;
      }

      const fallbackExpiresMs = outcome.demoMode
        ? nextExpiresMs
        : nowMs + Math.min(ttlSecs, ERROR_FALLBACK_TTL_SECS) * 1000;
      const fallback: PublicOverview = {
        ...buildFallbackOverview(locale),
        next_refresh_unix: Math.floor(fallbackExpiresMs / 1000),
      };
      store.cachedByLocale.set(locale, {
        data: fallback,
        lastSuccessAtMs: 0,
        expiresAtMs: fallbackExpiresMs,
      });
      return fallback;
    })
    .finally(() => {
      store.inFlightByLocale.delete(locale);
    });

  store.inFlightByLocale.set(locale, promise);
  return promise;
}

export async function getPublicOverview(
  locale: Locale = "en",
  waitIfExpired = false,
): Promise<PublicOverview> {
  const ttlSecs = Math.max(
    5,
    Math.min(
      300,
      Number.parseInt(process.env.BOT_CACHE_TTL_SECS ?? "", 10) || DEFAULT_CACHE_TTL_SECS,
    ),
  );
  const nowMs = Date.now();
  const store = getOverviewStore();
  const cached = store.cachedByLocale.get(locale);

  if (cached) {
    if (cached.expiresAtMs > nowMs) {
      return cached.data;
    }
    const ageMs = cached.lastSuccessAtMs > 0 ? nowMs - cached.lastSuccessAtMs : Number.POSITIVE_INFINITY;
    const mustWait = waitIfExpired || cached.data.source !== "live" || ageMs > MAX_STALE_AGE_MS;
    if (mustWait) {
      return startRefresh(locale, ttlSecs);
    }
    // Stale-While-Revalidate: return recent live snapshot immediately and refresh asynchronously
    void startRefresh(locale, ttlSecs);
    return cached.data;
  }

  return startRefresh(locale, ttlSecs);
}
