"use client";

import React, { useState } from "react";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { useOverview, type PublicLolProfile } from "@/entities/bot";
import { safeHttpUrl, safeImageUrl } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { dcBtnSx, dcCardSx, dcDividerSx } from "../styles";
import { ProfileChampionsView } from "./profile/ProfileChampionsView";
import { ProfileMatchesView } from "./profile/ProfileMatchesView";
import { ProfileOverviewView } from "./profile/ProfileOverviewView";
import { formatGroupedInt } from "./profile/profileFormat";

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

export function ProfilePreviewTab({ profile }: ProfilePreviewTabProps) {
  const { locale, t } = useLocale();
  const { overview } = useOverview();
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
        <ProfileOverviewView
          profile={displayProfile}
          hasLiveStats={hasLiveStats}
          isDemo={isDemo}
        />
      )}
      {subView === "champions" && <ProfileChampionsView profile={displayProfile} />}
      {subView === "matches" && <ProfileMatchesView profile={displayProfile} />}

      <Divider sx={dcDividerSx} />

      <Stack
        direction="row"
        spacing={0.75}
        useFlexGap
        sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
      >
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
