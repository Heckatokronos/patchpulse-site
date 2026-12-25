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
  type OverviewRefreshResult,
} from "@/entities/bot";
import { useLocale } from "@/shared/lib/i18n";
import { dcBtnSx, dcCardSx, dcDividerSx } from "../styles";

export function StatusPreviewTab() {
  const { locale, t } = useLocale();
  const { overview, refresh } = useOverview();
  const clockUnix = useClockUnix();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshResult, setRefreshResult] = useState<OverviewRefreshResult | null>(null);

  async function handleRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshResult(null);
    try {
      const result = await refresh();
      setRefreshResult(result === "ok" ? null : result);
    } finally {
      setRefreshing(false);
    }
  }

  const refreshNote =
    refreshResult === "stale"
      ? t.preview.statusStaleNote
      : refreshResult === "rate_limited"
        ? t.preview.statusRateLimited
        : refreshResult === "error"
          ? t.preview.statusFetchError
          : refreshResult === "network"
            ? t.preview.statusNetworkError
            : null;

  const isDemo = overview.source === "fallback";
  const isStale = overview.source === "live" && Boolean(overview.stale);
  const isPending = !isDemo && overview.status.updated_at_unix === null;
  const alerts = overview.status.alerts;
  const hasAlerts = !isDemo && !isPending && alerts.length > 0;

  const accentBorder = isDemo || isPending
    ? "#64748b"
    : hasAlerts
      ? "#f05252"
      : isStale
        ? "#f59e0b"
        : "#4ade80";

  const statusTitle = isDemo
    ? t.preview.statusDemo
    : isPending
      ? t.preview.statusPending
      : hasAlerts
        ? `${t.preview.statusAlertsPrefix} ${alerts.length}`
        : isStale
          ? t.preview.statusStale
          : t.preview.statusAllOk;

  const updatedLabel = isDemo
    ? t.preview.demoMode
    : formatRelativeSeconds(overview.status.updated_at_unix, locale, clockUnix);

  return (
    <Paper className="dc-card" sx={dcCardSx(accentBorder)}>
      <div className="dc-row-split">
        <div>
          <div className="dc-sub">
            {t.preview.statusRegionPrefix} {overview.status.platform.toUpperCase()}
          </div>
          <div className="dc-title">{statusTitle}</div>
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

      {isDemo ? (
        <div className="dc-text">{t.preview.statusDemoDesc}</div>
      ) : isPending ? (
        <div className="dc-text">{t.preview.statusPendingDesc}</div>
      ) : hasAlerts ? (
        <Stack spacing={1.25} className="dc-text">
          {alerts.map((alert, idx) => (
            <div key={idx}>
              <strong>
                {alert.severity === "maintenance" ? "🛠️" : "🔴"} {alert.title}
              </strong>
              {alert.description && <div>{alert.description}</div>}
            </div>
          ))}
        </Stack>
      ) : (
        <div className="dc-text">
          {isStale ? t.preview.statusStaleNote : t.preview.statusNoIncidents}
        </div>
      )}

      <Divider sx={dcDividerSx} />

      <div className="dc-row-split">
        <div className="dc-sub" aria-live="polite">
          {t.preview.statusUpdated} <span className="dc-ts">{updatedLabel}</span>
          {refreshNote ? ` · ${refreshNote}` : ""}
        </div>
        <Button size="small" onClick={handleRefresh} disabled={refreshing} sx={dcBtnSx}>
          {refreshing ? t.preview.statusRefreshing : t.preview.statusRefresh}
        </Button>
      </div>
    </Paper>
  );
}
