"use client";

import React from "react";
import type { PublicRankedEntry, PublicRecentForm } from "@/entities/bot";
import type { Locale } from "@/shared/lib/i18n";

export function formatMasteryPoints(points: number, locale: Locale): string {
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

export function formatGroupedInt(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-US").format(value);
}

export function RankedLine({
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

export function RecentFormBlock({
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
