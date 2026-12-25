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

export interface PublicRecentForm {
  games: number;
  wins: number;
  losses: number;
  winrate_pct: number;
  avg_kills: number;
  avg_deaths: number;
  avg_assists: number;
  kda_ratio: number;
  avg_dpm: number;
  avg_cs_per_min: number;
  avg_kp_pct: number;
  avg_vision: number;
  main_role_label: string | null;
}

export interface PublicRecentMatch {
  queue_label: string;
  champion_name: string;
  champion_icon_url: string | null;
  win: boolean;
  remake: boolean;
  kills: number;
  deaths: number;
  assists: number;
  kda_ratio: number;
  cs_per_min: number;
  dpm: number;
  kp_pct: number;
  duration_secs: number;
  end_unix: number;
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
  recent_form: PublicRecentForm | null;
  recent_matches: PublicRecentMatch[];
  top_champions: PublicTopChampion[];
  dpm_url: string;
  log_url: string;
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
  featured_profile_enabled?: boolean;
  featured_profile: PublicLolProfile | null;
  clash: PublicClashEvent[];
  news: Record<GameKey, PublicArticle[]>;
  changelog: PublicChangelogEntry[];
}
