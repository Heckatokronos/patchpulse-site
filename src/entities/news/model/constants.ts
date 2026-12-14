import type { GameKey, NewsCategory } from "@/shared";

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
    defaultUrl: "https://www.leagueoflegends.com/ru-ru/news/",
  },
  cs2: {
    label: "CS2",
    badge: "Counter-Strike 2 • Valve",
    borderVar: "var(--pp-cs2)",
    defaultUrl: "https://store.steampowered.com/news/app/730",
  },
};

export function formatCategoryBadge(cat: NewsCategory): string {
  if (cat === "patch_notes") return "📌 Патчноут";
  if (cat === "dev_blog") return "🛠️ Разработка";
  return "📰 Новости";
}
