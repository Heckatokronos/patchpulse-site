"use client";

import React from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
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
            border: "1px solid var(--pp-line)",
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
                <p>{entry.summary}</p>
                <Accordion sx={{ mt: 0.75 }}>
                  <AccordionSummary
                    sx={{
                      p: 0,
                      minHeight: "auto",
                      "& .MuiAccordionSummary-content": { my: 0.25 },
                    }}
                  >
                    <Typography
                      component="span"
                      sx={{ fontSize: "0.82rem", fontWeight: 500, color: "primary.main" }}
                    >
                      {t.changelog.detailsBtn}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 0, pt: 0.75 }}>
                    <div className="archive-extra">{entry.details}</div>
                  </AccordionDetails>
                </Accordion>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
