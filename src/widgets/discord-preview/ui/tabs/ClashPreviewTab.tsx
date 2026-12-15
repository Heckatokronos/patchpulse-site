"use client";

import React from "react";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { formatDateTime, type PublicClashEvent } from "@/entities/bot";
import { useLocale } from "@/shared/lib/i18n";
import { dcCardSx, dcDividerSx } from "../styles";

interface ClashPreviewTabProps {
  events: PublicClashEvent[];
}

export function ClashPreviewTab({ events }: ClashPreviewTabProps) {
  const { locale, t } = useLocale();

  return (
    <Paper className="dc-card" sx={dcCardSx("var(--pp-teal)")}>
      <div>
        <div className="dc-sub">{t.preview.clashSub}</div>
        <div className="dc-title">{t.preview.clashTitle}</div>
      </div>

      <Divider sx={dcDividerSx} />

      {events.length > 0 ? (
        <Stack spacing={1.2} className="dc-text">
          {events.map((ev, i) => (
            <div key={i}>
              <strong>{ev.cup_title}</strong>
              <div className="dc-sub">
                {t.preview.clashReg} {formatDateTime(ev.registration_unix, locale)} ·{" "}
                {t.preview.clashStart} {formatDateTime(ev.start_unix, locale)}
              </div>
            </div>
          ))}
        </Stack>
      ) : (
        <div className="dc-text">{t.preview.clashEmpty}</div>
      )}
    </Paper>
  );
}
