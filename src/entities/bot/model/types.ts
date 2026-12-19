import type { GameKey, NewsCategory } from "@/shared";

export type { GameKey, NewsCategory };

export interface PublicArticle {
  category: NewsCategory;
  title: string;
  description: string;
  full_description: string;
  url: string;
  image_url: string | null;
}

export interface PublicStatusAlert {
  severity: "incident" | "maintenance";
  title: string;
  description: string;
  status_url: string;
}

export interface PublicRotation {
  free_champions: string[];
  new_player_champions: string[];
  max_new_player_level: number | null;
  updated_at_unix: number;
}

export interface PublicRankedEntry {
  tier: string;
  division: string;
  label: string;
  emoji: string;
  lp: number;
  wins: number;
  losses: number;
  winrate_pct: number;
  hot_streak: boolean;
}

export interface PublicTopChampion {
  name: string;
  level: number;
  points: number;
  last_play_unix: number | null;
  icon_url: string | null;
}

export interface PublicChallengeSummary {
  level: string;
  label: string;
  emoji: string;
  current: number;
}

export interface PublicLolProfile {
  game_name: string;
  tag_line: string;
  region: string;
  accent_color: string;
  summoner_level: number;
  profile_icon_url: string | null;
  splash_url: string | null;
  solo_rank: PublicRankedEntry | null;
  flex_rank: PublicRankedEntry | null;
  total_mastery_score: number | null;
  challenges: PublicChallengeSummary | null;
  top_champions: PublicTopChampion[];
  opgg_url: string;
  fetched_at_unix: number;
}

export interface PublicClashEvent {
  cup_title: string;
  registration_unix: number;
  start_unix: number;
}

export interface PublicChangelogEntry {
  version: string;
  date: string;
  tag: string;
  title: string;
  paragraphs: string[];
}

export interface PublicBotStats {
  version: string;
  uptime_secs: number;
  guilds_count: number;
  poll_cycles: number;
  poll_errors: number;
  last_poll_unix: number | null;
  riot_platform: string;
  riot_key_ok: boolean;
  deadlock_checked: boolean;
  deadlock_rss_ok: boolean;
  deadlock_steam_ok: boolean;
}

export interface PublicOverview {
  source: "live" | "fallback";
  stale?: boolean;
  fetched_at_unix: number;
  next_refresh_unix?: number;
  bot: PublicBotStats;
  status: {
    platform: string;
    alerts: PublicStatusAlert[];
    updated_at_unix: number | null;
  };
  rotation: PublicRotation | null;
  featured_profile: PublicLolProfile | null;
  clash: PublicClashEvent[];
  news: Record<GameKey, PublicArticle[]>;
  changelog: PublicChangelogEntry[];
}
