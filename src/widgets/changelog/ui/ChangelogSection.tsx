"use client";

import React from "react";
import Paper from "@mui/material/Paper";
import { useLocale } from "@/shared/lib/i18n";

export function ChangelogSection() {
  const { t } = useLocale();

  return (
    <section id="blog" className="band">
      <div className="wrap">
        <div className="band-head">
          <div>
            <h2>{t.changelog.heading}</h2>
            <p>{t.changelog.sub}</p>
          </div>
        </div>

        <Paper
          component="article"
          className="latest-note"
          sx={{
            bgcolor: "background.paper",
            borderRadius: "var(--pp-corner)",
          }}
        >
          <div className="latest-meta">
            <span className="latest-date">{t.changelog.latestDate}</span>
            <span className="latest-tag">{t.changelog.latestTag}</span>
          </div>
          <h3>{t.changelog.latestTitle}</h3>
          <p>{t.changelog.latestP1}</p>
          <p>{t.changelog.latestP2}</p>
        </Paper>

        <div className="archive-list">
          {t.changelog.archive.map((entry) => (
            <article className="archive-item" key={entry.title}>
              <div className="archive-meta">
                <span className="archive-date">{entry.date}</span>
                <span className="archive-cat">{entry.cat}</span>
              </div>
              <div className="archive-body">
                <h4>{entry.title}</h4>
                <p>
                  {entry.summary} {entry.details}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
