"use client";

import React from "react";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import { formatRelativeSeconds, useClockUnix, type PublicLolProfile } from "@/entities/bot";
import { safeImageUrl } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { dcDividerSx } from "../../styles";
import { RecentFormBlock } from "./profileFormat";

interface ProfileMatchesViewProps {
  profile: PublicLolProfile;
}

export function ProfileMatchesView({ profile }: ProfileMatchesViewProps) {
  const { locale, t } = useLocale();
  const clockUnix = useClockUnix();

  return (
    <>
      <Divider sx={dcDividerSx} />
      {profile.recent_form && (
        <>
          <RecentFormBlock
            form={profile.recent_form}
            locale={locale}
            prefix={t.preview.profileFormPrefix}
            suffix={t.preview.profileFormSuffix}
            csUnit={t.preview.profileCsUnit}
          />
          <Divider sx={dcDividerSx} />
        </>
      )}
      {profile.recent_matches.length > 0 ? (
        <Stack spacing={0.75}>
          {profile.recent_matches.map((m, idx) => {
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
                    {m.dpm} DPM · {m.cs_per_min.toFixed(1)} {t.preview.profileCsUnit} · {m.kp_pct}%
                    KP · {mins}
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
  );
}
