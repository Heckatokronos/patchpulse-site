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
  fetched_at_unix: number;
  bot: PublicBotStats;
  status: {
    platform: string;
    alerts: PublicStatusAlert[];
    updated_at_unix: number | null;
  };
  rotation: PublicRotation | null;
  clash: PublicClashEvent[];
  news: {
    lol: PublicArticle[];
    deadlock: PublicArticle[];
    cs2: PublicArticle[];
    dota2: PublicArticle[];
    overwatch2: PublicArticle[];
    valorant: PublicArticle[];
  };
  changelog: PublicChangelogEntry[];
}
