"use client";

import React from "react";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import { formatRelativeSeconds, useClockUnix, type PublicLolProfile } from "@/entities/bot";
import { safeImageUrl } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { dcDividerSx } from "../../styles";
import { formatMasteryPoints } from "./profileFormat";

interface ProfileChampionsViewProps {
  profile: PublicLolProfile;
}

export function ProfileChampionsView({ profile }: ProfileChampionsViewProps) {
  const { locale, t } = useLocale();
  const clockUnix = useClockUnix();

  return (
    <>
      <Divider sx={dcDividerSx} />
      {profile.top_champions.length > 0 ? (
        <Stack spacing={0.85}>
          {profile.top_champions.map((champ, idx) => {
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
  );
}
