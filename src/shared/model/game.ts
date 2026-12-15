export type NewsCategory = "patch_notes" | "dev_blog" | "general";

export const GAME_KEYS = [
  "deadlock",
  "lol",
  "valorant",
  "overwatch2",
  "cs2",
  "dota2",
] as const;

export type GameKey = (typeof GAME_KEYS)[number];
