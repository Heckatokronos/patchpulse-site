"use client";

import React, { useMemo } from "react";
import Paper from "@mui/material/Paper";
import { useOverview, type PublicChangelogEntry } from "@/entities/bot";
import { PlusIcon, ScrollReveal, WordReveal } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

export function ChangelogSection() {
  const { locale, t } = useLocale();
  const { overview, overviewLocale } = useOverview();

  const fallbackEntries = useMemo<PublicChangelogEntry[]>(() => {
    const latest: PublicChangelogEntry = {
      version: "",
      date: t.changelog.latestDate,
      tag: t.changelog.latestTag,
      title: t.changelog.latestTitle,
      paragraphs: [t.changelog.latestP1, t.changelog.latestP2].filter(Boolean),
    };
    const archive: PublicChangelogEntry[] = t.changelog.archive.map((entry) => ({
      version: "",
      date: entry.date,
      tag: entry.cat,
      title: entry.title,
      paragraphs: [entry.summary, entry.details].filter(Boolean),
    }));
    return [latest, ...archive];
  }, [t]);

  const entries =
    overviewLocale === locale && overview.changelog.length > 0
      ? overview.changelog
      : fallbackEntries;

  const latest = entries[0];
  const archive = entries.slice(1);

  const versionMeta = latest?.date
    ? `${latest.date} · ${t.changelog.versionCaption}`
    : t.changelog.versionCaption;

  return (
    <section id="blog" className="band band-sticky-host">
      <div className="wrap">
        <div className="changelog-layout">
          <div className="changelog-intro">
            <div className="section-kicker">{t.changelog.kicker}</div>
            <WordReveal as="h2" text={t.changelog.heading} />
            <p>{t.changelog.sub}</p>

            <div className="changelog-version-block">
              <div className="changelog-version">{overview.bot.version}</div>
              <div className="changelog-version-meta">{versionMeta}</div>
            </div>
          </div>

          <ScrollReveal className="changelog-feed">
            {latest && (
              <Paper
                component="article"
                className="latest-note"
                sx={{
                  bgcolor: "var(--pp-panel)",
                  borderRadius: "var(--pp-corner)",
                }}
              >
                <div className="latest-meta">
                  <span className="latest-date">{latest.date}</span>
                  <span className="latest-tag">{latest.tag}</span>
                </div>
                <h3>{latest.title}</h3>
                {latest.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </Paper>
            )}

            <div className="archive-list">
              {archive.map((entry) => (
                <details
                  className="archive-accordion"
                  key={`${entry.version}-${entry.date}-${entry.title}`}
                >
                  <summary className="archive-summary">
                    <span className="archive-date">{entry.date}</span>
                    <span className="archive-title-wrap">
                      <span className="archive-title">{entry.title}</span>
                      <span className="archive-cat">{entry.tag}</span>
                    </span>
                    <span className="archive-plus" aria-hidden="true">
                      <PlusIcon size={15} />
                    </span>
                  </summary>
                  <div className="archive-panel">
                    {entry.paragraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
