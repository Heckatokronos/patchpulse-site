"use client";

import React, { useState } from "react";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { formatRelativeSeconds, useOverview } from "@/entities/bot";
import { useLocale } from "@/shared/lib/i18n";
import { dcBtnSx, dcCardSx, dcDividerSx } from "../styles";

export function StatusPreviewTab() {
  const { locale, t } = useLocale();
  const { overview, refresh } = useOverview();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);

  async function handleRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshNote(null);
    try {
      const result = await refresh();
      if (result === "rate_limited") {
        setRefreshNote(t.preview.statusRateLimited);
      } else if (result === "error") {
        setRefreshNote(t.preview.statusFetchError);
      } else if (result === "network") {
        setRefreshNote(t.preview.statusNetworkError);
      }
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <Paper
      className="dc-card"
      sx={dcCardSx(overview.status.alerts.length > 0 ? "#f05252" : "#4ade80")}
    >
      <div className="dc-row-split">
        <div>
          <div className="dc-sub">
            {t.preview.statusRegionPrefix} {overview.status.platform.toUpperCase()}
          </div>
          <div className="dc-title">
            {overview.status.alerts.length > 0
              ? `${t.preview.statusAlertsPrefix} ${overview.status.alerts.length}`
              : t.preview.statusAllOk}
          </div>
        </div>
        <Button
          size="small"
          href={`https://status.riotgames.com/lol?region=${encodeURIComponent(
            overview.status.platform,
          )}&locale=${locale === "en" ? "en_US" : "ru_RU"}`}
          target="_blank"
          rel="noopener noreferrer"
          sx={dcBtnSx}
        >
          {t.preview.statusRiotLink}
        </Button>
      </div>

      <Divider sx={dcDividerSx} />

      {overview.status.alerts.length > 0 ? (
        <Stack spacing={1} className="dc-text">
          {overview.status.alerts.slice(0, 3).map((alert, idx) => (
            <div key={idx}>
              <strong>
                {alert.severity === "maintenance" ? "🛠️" : "🔴"} {alert.title}
              </strong>
              {alert.description && <div>{alert.description}</div>}
            </div>
          ))}
        </Stack>
      ) : (
        <div className="dc-text">{t.preview.statusNoIncidents}</div>
      )}

      <Divider sx={dcDividerSx} />

      <div className="dc-row-split">
        <div className="dc-sub">
          {t.preview.statusUpdated}{" "}
          <span className="dc-ts">
            {formatRelativeSeconds(overview.status.updated_at_unix, locale)}
          </span>
          {refreshNote ? ` · ${refreshNote}` : ""}
        </div>
        <Button size="small" onClick={handleRefresh} disabled={refreshing} sx={dcBtnSx}>
          {refreshing ? t.preview.statusRefreshing : t.preview.statusRefresh}
        </Button>
      </div>
    </Paper>
  );
}
