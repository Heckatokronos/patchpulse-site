import type { GameKey, NewsCategory } from "@/shared";
import type { Locale } from "@/shared/lib/i18n";

export const GAME_META: Record<
  GameKey,
  { label: string; badge: string; borderVar: string; defaultUrl: string }
> = {
  deadlock: {
    label: "Deadlock",
    badge: "Deadlock • Valve",
    borderVar: "var(--pp-deadlock)",
    defaultUrl: "https://store.steampowered.com/news/app/1422450",
  },
  lol: {
    label: "LoL",
    badge: "League of Legends • Riot",
    borderVar: "var(--pp-lol)",
    defaultUrl: "https://www.leagueoflegends.com/en-us/news/",
  },
  cs2: {
    label: "CS2",
    badge: "Counter-Strike 2 • Valve",
    borderVar: "var(--pp-cs2)",
    defaultUrl: "https://store.steampowered.com/news/app/730",
  },
  dota2: {
    label: "Dota 2",
    badge: "Dota 2 • Valve",
    borderVar: "var(--pp-dota2)",
    defaultUrl: "https://store.steampowered.com/news/app/570",
  },
  overwatch2: {
    label: "OW2",
    badge: "Overwatch 2 • Blizzard",
    borderVar: "var(--pp-overwatch2)",
    defaultUrl: "https://overwatch.blizzard.com/en-us/news/patch-notes/",
  },
  valorant: {
    label: "VALORANT",
    badge: "VALORANT • Riot",
    borderVar: "var(--pp-valorant)",
    defaultUrl: "https://playvalorant.com/en-us/news/",
  },
};

export function formatCategoryBadge(cat: NewsCategory, locale: Locale = "ru"): string {
  if (locale === "en") {
    if (cat === "patch_notes") return "📌 Patch Notes";
    if (cat === "dev_blog") return "🛠️ Dev Blog";
    return "📰 News";
  }
  if (cat === "patch_notes") return "📌 Патчноут";
  if (cat === "dev_blog") return "🛠️ Разработка";
  return "📰 Новости";
}
