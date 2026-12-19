"use client";

import React, { useState } from "react";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import {
  formatRelativeSeconds,
  useOverview,
  type PublicLolProfile,
  type PublicRankedEntry,
} from "@/entities/bot";
import { safeHttpUrl, safeImageUrl } from "@/shared";
import { useLocale, type Locale } from "@/shared/lib/i18n";
import { dcBtnSx, dcCardSx, dcDividerSx } from "../styles";

interface ProfilePreviewTabProps {
  profile: PublicLolProfile | null;
}

type ProfileSubView = "overview" | "champions";

const dcActiveBtnSx = {
  ...dcBtnSx,
  bgcolor: "#5865f2",
  color: "#ffffff",
  borderColor: "rgba(255,255,255,0.16)",
  "&:hover": { bgcolor: "#4752c4" },
};

function formatMasteryPoints(points: number, locale: Locale): string {
  if (points >= 1_000_000) {
    const m = (points / 1_000_000).toFixed(1);
    return locale === "ru" ? `${m.replace(".", ",")} млн` : `${m}M`;
  }
  if (points >= 1_000) {
    const k = Math.round(points / 1_000);
    return locale === "ru" ? `${k} тыс.` : `${k}K`;
  }
  return String(points);
}

function formatGroupedInt(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-US").format(value);
}

function RankedLine({
  label,
  entry,
  locale,
  unrankedText,
}: {
  label: string;
  entry: PublicRankedEntry | null;
  locale: Locale;
  unrankedText: string;
}) {
  if (!entry) {
    return (
      <div className="dc-profile-rank-row">
        <strong>{label}:</strong> <span className="dc-profile-muted">{unrankedText}</span>
      </div>
    );
  }
  const wUnit = locale === "ru" ? "П" : "W";
  const lUnit = locale === "ru" ? "Пор." : "L";
  return (
    <div className="dc-profile-rank-row">
      <strong>{label}:</strong> {entry.emoji} <strong>{entry.label}</strong> · {entry.lp} LP ·{" "}
      {entry.wins}
      {wUnit} / {entry.losses}
      {lUnit} ({entry.winrate_pct}%){entry.hot_streak ? " 🔥" : ""}
    </div>
  );
}

export function ProfilePreviewTab({ profile }: ProfilePreviewTabProps) {
  const { locale, t } = useLocale();
  const { overview, clockUnix } = useOverview();
  const [subView, setSubView] = useState<ProfileSubView>("overview");

  const isDemo = overview.source === "fallback";
  const displayProfile: PublicLolProfile = profile ?? {
    game_name: "AevaStyleLol",
    tag_line: "Hecka",
    region: overview.status.platform.toUpperCase() || "RU",
    accent_color: "#0ac8b9",
    summoner_level: 0,
    profile_icon_url: null,
    splash_url: null,
    solo_rank: null,
    flex_rank: null,
    total_mastery_score: null,
    challenges: null,
    top_champions: [],
    opgg_url: "https://www.op.gg/summoners/ru/AevaStyleLol-Hecka",
    fetched_at_unix: overview.fetched_at_unix,
  };

  const hasLiveStats = !isDemo && profile !== null && profile.summoner_level > 0;
  const iconSrc = safeImageUrl(displayProfile.profile_icon_url);
  const splashSrc = safeImageUrl(displayProfile.splash_url);
  const opggHref = safeHttpUrl(displayProfile.opgg_url);

  const metaParts: string[] = [];
  if (displayProfile.summoner_level > 0) {
    metaParts.push(`${t.preview.profileLevel}: ${displayProfile.summoner_level}`);
  }
  if (displayProfile.total_mastery_score !== null && displayProfile.total_mastery_score > 0) {
    metaParts.push(`${t.preview.profileMastery}: ${displayProfile.total_mastery_score}`);
  }

  return (
    <Paper className="dc-card" sx={dcCardSx(displayProfile.accent_color)}>
      <div className="dc-profile-head">
        <div className="dc-profile-head-meta">
          <div className="dc-sub">
            {t.preview.profileServerPrefix} {displayProfile.region}
          </div>
          <div className="dc-title">
            {displayProfile.game_name}
            <span className="dc-profile-tag">#{displayProfile.tag_line}</span>
          </div>
          {metaParts.length > 0 && (
            <div className="dc-sub dc-profile-stats">{metaParts.join(" · ")}</div>
          )}
          {displayProfile.challenges && (
            <div className="dc-sub">
              {t.preview.profileChallenges}: {displayProfile.challenges.emoji}{" "}
              <strong>{displayProfile.challenges.label}</strong> (
              {formatGroupedInt(displayProfile.challenges.current, locale)})
            </div>
          )}
        </div>

        <div className="dc-profile-thumb">
          <img
            src={iconSrc ?? "/assets/logo.svg"}
            alt={`${displayProfile.game_name}#${displayProfile.tag_line}`}
            width={52}
            height={52}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith("/assets/logo.svg")) {
                e.currentTarget.src = "/assets/logo.svg";
              }
            }}
          />
        </div>
      </div>

      {subView === "overview" ? (
        <>
          {splashSrc && (
            <div className="dc-cover dc-profile-splash">
              <img
                src={splashSrc}
                alt={displayProfile.top_champions[0]?.name ?? displayProfile.game_name}
                width={480}
                height={88}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith("/assets/patch-cover.svg")) {
                    e.currentTarget.src = "/assets/patch-cover.svg";
                  }
                }}
              />
            </div>
          )}

          <Divider sx={dcDividerSx} />

          {hasLiveStats ? (
            <>
              <div className="dc-text">
                <div className="dc-profile-section-title">{t.preview.profileRankedTitle}</div>
                <RankedLine
                  label={t.preview.profileSoloLabel}
                  entry={displayProfile.solo_rank}
                  locale={locale}
                  unrankedText={t.preview.profileUnranked}
                />
                <RankedLine
                  label={t.preview.profileFlexLabel}
                  entry={displayProfile.flex_rank}
                  locale={locale}
                  unrankedText={t.preview.profileUnranked}
                />
              </div>

              {displayProfile.top_champions.length > 0 && (
                <>
                  <Divider sx={dcDividerSx} />
                  <div className="dc-text">
                    <div className="dc-profile-section-title">
                      {t.preview.profileTopChampsTitle}
                    </div>
                    <div className="dc-profile-champ-summary">
                      {displayProfile.top_champions.map((champ, idx) => (
                        <div key={champ.name} className="dc-profile-champ-line">
                          <span>
                            {idx + 1}. <strong>{champ.name}</strong>
                          </span>
                          <span className="dc-sub">
                            {t.preview.profileLvShort} {champ.level} ·{" "}
                            {formatMasteryPoints(champ.points, locale)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="dc-text">
              {isDemo ? t.preview.profileDemoHint : t.preview.profilePendingHint}
            </div>
          )}
        </>
      ) : (
        <>
          <Divider sx={dcDividerSx} />
          {displayProfile.top_champions.length > 0 ? (
            <Stack spacing={0.85}>
              {displayProfile.top_champions.map((champ, idx) => {
                const champIcon = safeImageUrl(champ.icon_url);
                return (
                  <div key={champ.name} className="dc-champ-row">
                    <div className="dc-champ-info">
                      <div className="dc-champ-name">
                        {idx + 1}. {champ.name}
                      </div>
                      <div className="dc-sub">
                        {t.preview.profileLevel}: <strong>{champ.level}</strong> ·{" "}
                        {t.preview.profilePointsLabel}:{" "}
                        <strong>{formatMasteryPoints(champ.points, locale)}</strong>
                      </div>
                      {champ.last_play_unix && (
                        <div className="dc-sub">
                          {t.preview.profileLastPlayed}{" "}
                          <span className="dc-ts">
                            {formatRelativeSeconds(champ.last_play_unix, locale, clockUnix)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="dc-champ-thumb">
                      <img
                        src={champIcon ?? "/assets/logo.svg"}
                        alt={champ.name}
                        width={40}
                        height={40}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith("/assets/logo.svg")) {
                            e.currentTarget.src = "/assets/logo.svg";
                          }
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </Stack>
          ) : (
            <div className="dc-text">{t.preview.profileNoChamps}</div>
          )}
        </>
      )}

      <Divider sx={dcDividerSx} />

      <Stack direction="row" spacing={0.85} useFlexGap sx={{ flexWrap: "wrap" }}>
        <Button
          size="small"
          onClick={() => setSubView("overview")}
          aria-pressed={subView === "overview"}
          sx={subView === "overview" ? dcActiveBtnSx : dcBtnSx}
        >
          {t.preview.profileTabOverview}
        </Button>
        <Button
          size="small"
          onClick={() => setSubView("champions")}
          aria-pressed={subView === "champions"}
          sx={subView === "champions" ? dcActiveBtnSx : dcBtnSx}
        >
          {t.preview.profileTabChampions}
        </Button>
        {opggHref && (
          <Button
            size="small"
            href={opggHref}
            target="_blank"
            rel="noopener noreferrer"
            sx={dcBtnSx}
          >
            OP.GG ↗
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
