"use client";

import React, { useState } from "react";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import {
  formatRelativeSeconds,
  useClockUnix,
  useOverview,
  type PublicLolProfile,
  type PublicRankedEntry,
  type PublicRecentForm,
} from "@/entities/bot";
import { safeHttpUrl, safeImageUrl } from "@/shared";
import { useLocale, type Locale } from "@/shared/lib/i18n";
import { dcBtnSx, dcCardSx, dcDividerSx } from "../styles";

interface ProfilePreviewTabProps {
  profile: PublicLolProfile | null;
}

type ProfileSubView = "overview" | "champions" | "matches";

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

function RecentFormBlock({
  form,
  locale,
  prefix,
  suffix,
  csUnit,
}: {
  form: PublicRecentForm;
  locale: Locale;
  prefix: string;
  suffix: string;
  csUnit: string;
}) {
  const wUnit = locale === "ru" ? "П" : "W";
  const lUnit = locale === "ru" ? "Пор." : "L";
  return (
    <div className="dc-text">
      <div className="dc-profile-section-title">
        {prefix} {form.games} {suffix}
      </div>
      <div className="dc-profile-rank-row">
        <strong>{form.winrate_pct}% WR</strong> ({form.wins}
        {wUnit} / {form.losses}
        {lUnit}) · <strong>{form.kda_ratio.toFixed(2)} KDA</strong> ({form.avg_kills.toFixed(1)} /{" "}
        {form.avg_deaths.toFixed(1)} / {form.avg_assists.toFixed(1)})
      </div>
      <div className="dc-sub dc-profile-stats">
        <strong>{form.avg_dpm} DPM</strong> · <strong>{form.avg_cs_per_min.toFixed(1)} {csUnit}</strong>{" "}
        · <strong>{form.avg_kp_pct}% KP</strong>
        {form.main_role_label ? ` · ${form.main_role_label}` : ""}
      </div>
    </div>
  );
}

export function ProfilePreviewTab({ profile }: ProfilePreviewTabProps) {
  const { locale, t } = useLocale();
  const { overview } = useOverview();
  const clockUnix = useClockUnix();
  const [subView, setSubView] = useState<ProfileSubView>("overview");

  const isDemo = overview.source === "fallback";
  const isDisabled = !isDemo && overview.featured_profile_enabled === false && profile === null;

  if (isDisabled) {
    return (
      <Paper className="dc-card" sx={dcCardSx("#0ac8b9")}>
        <div className="dc-sub">
          {t.preview.profileServerPrefix} {overview.status.platform.toUpperCase() || "RU"}
        </div>
        <div className="dc-title">/profile lol</div>
        <Divider sx={dcDividerSx} />
        <div className="dc-text">{t.preview.profileDisabledHint}</div>
      </Paper>
    );
  }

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
    recent_form: null,
    recent_matches: [],
    top_champions: [],
    dpm_url: "https://dpm.lol/AevaStyleLol-Hecka",
    log_url: "https://www.leagueofgraphs.com/summoner/ru/AevaStyleLol-Hecka",
    fetched_at_unix: overview.fetched_at_unix,
  };

  const hasLiveStats = !isDemo && profile !== null && profile.summoner_level > 0;
  const iconSrc = safeImageUrl(displayProfile.profile_icon_url);
  const splashSrc = safeImageUrl(displayProfile.splash_url);
  const dpmHref = safeHttpUrl(displayProfile.dpm_url);
  const logHref = safeHttpUrl(displayProfile.log_url);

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

      {subView === "overview" && (
        <>
          {splashSrc && (
            <div className="dc-cover dc-profile-splash">
              <img
                src={splashSrc}
                alt={displayProfile.top_champions[0]?.name ?? displayProfile.game_name}
                width={480}
                height={86}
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

              {displayProfile.recent_form && (
                <>
                  <Divider sx={dcDividerSx} />
                  <RecentFormBlock
                    form={displayProfile.recent_form}
                    locale={locale}
                    prefix={t.preview.profileFormPrefix}
                    suffix={t.preview.profileFormSuffix}
                    csUnit={t.preview.profileCsUnit}
                  />
                </>
              )}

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
      )}

      {subView === "champions" && (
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

      {subView === "matches" && (
        <>
          <Divider sx={dcDividerSx} />
          {displayProfile.recent_form && (
            <>
              <RecentFormBlock
                form={displayProfile.recent_form}
                locale={locale}
                prefix={t.preview.profileFormPrefix}
                suffix={t.preview.profileFormSuffix}
                csUnit={t.preview.profileCsUnit}
              />
              <Divider sx={dcDividerSx} />
            </>
          )}
          {displayProfile.recent_matches.length > 0 ? (
            <Stack spacing={0.75}>
              {displayProfile.recent_matches.map((m, idx) => {
                const champIcon = safeImageUrl(m.champion_icon_url);
                const outcomeClass = m.remake ? "is-remake" : m.win ? "is-win" : "is-loss";
                const outcomeLabel = m.remake
                  ? `⚪ ${t.preview.profileRemake}`
                  : m.win
                    ? `🟢 ${t.preview.profileWin}`
                    : `🔴 ${t.preview.profileLoss}`;
                const mins = Math.max(1, Math.floor(m.duration_secs / 60));
                const kdaText =
                  m.deaths === 0 ? t.preview.profilePerfect : `${m.kda_ratio.toFixed(1)} KDA`;

                return (
                  <div
                    key={`${m.champion_name}-${m.end_unix}-${idx}`}
                    className={`dc-champ-row dc-match-row ${outcomeClass}`}
                  >
                    <div className="dc-champ-info">
                      <div className="dc-sub">
                        <strong>{outcomeLabel}</strong> · {m.queue_label}
                        {m.end_unix > 0 && (
                          <>
                            {" "}
                            ·{" "}
                            <span className="dc-ts">
                              {formatRelativeSeconds(m.end_unix, locale, clockUnix)}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="dc-champ-name">
                        {m.champion_name} · {m.kills}/{m.deaths}/{m.assists}{" "}
                        <span className="dc-sub">({kdaText})</span>
                      </div>
                      <div className="dc-sub">
                        {m.dpm} DPM · {m.cs_per_min.toFixed(1)} {t.preview.profileCsUnit} ·{" "}
                        {m.kp_pct}% KP · {mins}
                        {t.preview.profileMinUnit}
                      </div>
                    </div>
                    <div className="dc-champ-thumb">
                      <img
                        src={champIcon ?? "/assets/logo.svg"}
                        alt={m.champion_name}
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
            <div className="dc-text">{t.preview.profileNoMatches}</div>
          )}
        </>
      )}

      <Divider sx={dcDividerSx} />

      <Stack spacing={0.75}>
        <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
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
          <Button
            size="small"
            onClick={() => setSubView("matches")}
            aria-pressed={subView === "matches"}
            sx={subView === "matches" ? dcActiveBtnSx : dcBtnSx}
          >
            {t.preview.profileTabMatches}
          </Button>
        </Stack>

        {(dpmHref || logHref) && (
          <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
            {dpmHref && (
              <Button
                size="small"
                href={dpmHref}
                target="_blank"
                rel="noopener noreferrer"
                sx={dcBtnSx}
              >
                DPM.lol ↗
              </Button>
            )}
            {logHref && (
              <Button
                size="small"
                href={logHref}
                target="_blank"
                rel="noopener noreferrer"
                sx={dcBtnSx}
              >
                League of Graphs ↗
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
