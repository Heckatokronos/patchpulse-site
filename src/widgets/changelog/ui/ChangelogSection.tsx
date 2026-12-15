"use client";

import React, { useMemo } from "react";
import Paper from "@mui/material/Paper";
import { useOverview, type PublicChangelogEntry } from "@/entities/bot";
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

  return (
    <section id="blog" className="band">
      <div className="wrap">
        <div className="band-head">
          <div>
            <h2>{t.changelog.heading}</h2>
            <p>{t.changelog.sub}</p>
          </div>
        </div>

        {latest && (
          <Paper
            component="article"
            className="latest-note"
            sx={{
              bgcolor: "background.paper",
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
            <article className="archive-item" key={`${entry.version}-${entry.title}`}>
              <div className="archive-meta">
                <span className="archive-date">{entry.date}</span>
                <span className="archive-cat">{entry.tag}</span>
              </div>
              <div className="archive-body">
                <h4>{entry.title}</h4>
                <p>{entry.paragraphs.join(" ")}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
