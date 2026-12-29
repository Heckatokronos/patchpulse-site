"use client";

import React from "react";
import Divider from "@mui/material/Divider";
import type { PublicLolProfile } from "@/entities/bot";
import { safeImageUrl } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { dcDividerSx } from "../../styles";
import { RankedLine, RecentFormBlock, formatMasteryPoints } from "./profileFormat";

interface ProfileOverviewViewProps {
  profile: PublicLolProfile;
  hasLiveStats: boolean;
  isDemo: boolean;
}

export function ProfileOverviewView({
  profile,
  hasLiveStats,
  isDemo,
}: ProfileOverviewViewProps) {
  const { locale, t } = useLocale();
  const splashSrc = safeImageUrl(profile.splash_url);

  return (
    <>
      {splashSrc && (
        <div className="dc-cover dc-profile-splash">
          <img
            src={splashSrc}
            alt={profile.top_champions[0]?.name ?? profile.game_name}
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
              entry={profile.solo_rank}
              locale={locale}
              unrankedText={t.preview.profileUnranked}
            />
            <RankedLine
              label={t.preview.profileFlexLabel}
              entry={profile.flex_rank}
              locale={locale}
              unrankedText={t.preview.profileUnranked}
            />
          </div>

          {profile.recent_form && (
            <>
              <Divider sx={dcDividerSx} />
              <RecentFormBlock
                form={profile.recent_form}
                locale={locale}
                prefix={t.preview.profileFormPrefix}
                suffix={t.preview.profileFormSuffix}
                csUnit={t.preview.profileCsUnit}
              />
            </>
          )}

          {profile.top_champions.length > 0 && (
            <>
              <Divider sx={dcDividerSx} />
              <div className="dc-text">
                <div className="dc-profile-section-title">{t.preview.profileTopChampsTitle}</div>
                <div className="dc-profile-champ-summary">
                  {profile.top_champions.map((champ, idx) => (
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
  );
}
