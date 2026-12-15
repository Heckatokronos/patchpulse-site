"use client";

import React from "react";
import Paper from "@mui/material/Paper";
import type { PublicOverview } from "@/entities/bot";
import { MiniClashPreview } from "@/features/clash-lfg";
import { useLocale } from "@/shared/lib/i18n";

interface FeaturesShowcaseProps {
  overview: PublicOverview;
}

export function FeaturesShowcase({ overview }: FeaturesShowcaseProps) {
  const { t } = useLocale();
  const nextCupTitle = overview.clash[0]?.cup_title ?? t.features.defaultMiniCup;

  return (
    <section id="features" className="band">
      <div className="wrap">
        <div className="band-head">
          <div>
            <h2>{t.features.heading}</h2>
            <p>{t.features.sub}</p>
          </div>
        </div>

        <div className="showcase-stack">
          <Paper
            component="article"
            className="spotlight-block"
            sx={{
              bgcolor: "background.paper",
              borderRadius: "var(--pp-corner)",
            }}
          >
            <div>
              <div className="glyph-head">
                <div className="glyph-mark" style={{ color: "var(--pp-lol)" }}>
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <rect
                      x="2.5"
                      y="3"
                      width="15"
                      height="14"
                      rx="2.5"
                      fill="currentColor"
                      fillOpacity="0.14"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M6 7.5h8M6 10.5h8M6 13.5h5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3>{t.features.spotlightTitle}</h3>
              </div>
              <p>{t.features.spotlightCopy}</p>
              <div className="muted-line">{t.features.spotlightMuted}</div>
            </div>

            <div className="spotlight-media">
              <img
                src="/assets/patch-cover.svg"
                alt={t.features.spotlightImgAlt}
                loading="lazy"
                decoding="async"
              />
              <div className="spotlight-caption">
                <span>
                  LoL · {overview.news.lol.length} {t.features.cachedWord}
                </span>
                <span>
                  Deadlock · {overview.news.deadlock.length} {t.features.cachedWord}
                </span>
                <span>
                  CS2 · {overview.news.cs2.length} {t.features.cachedWord}
                </span>
                <span>
                  Dota 2 · {overview.news.dota2.length} {t.features.cachedWord}
                </span>
                <span>
                  VALORANT · {overview.news.valorant.length} {t.features.cachedWord}
                </span>
                <span>
                  OW2 · {overview.news.overwatch2.length} {t.features.cachedWord}
                </span>
              </div>
            </div>
          </Paper>

          <div className="split-duo">
            <Paper
              component="article"
              className="clash-block"
              sx={{
                bgcolor: "var(--pp-surface-low)",
                borderRadius: "var(--pp-corner)",
              }}
            >
              <div>
                <div className="glyph-head">
                  <div className="glyph-mark" style={{ color: "var(--pp-teal)" }}>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M6 3.5h8v4.5a4 4 0 0 1-8 0V3.5Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M6 5H3.5v1.5A2.5 2.5 0 0 0 6 9M14 5h2.5v1.5A2.5 2.5 0 0 1 14 9M10 12v4M7 16h6"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <h3>{t.features.clashTitle}</h3>
                </div>
                <p>{t.features.clashCopy}</p>
              </div>

              <MiniClashPreview cupTitle={nextCupTitle} />
            </Paper>

            <Paper
              className="utility-column"
              sx={{
                bgcolor: "background.paper",
                borderRadius: "var(--pp-corner)",
              }}
            >
              <div className="utility-row">
                <div className="glyph-head">
                  <div className="glyph-mark" style={{ color: "var(--pp-gold)" }}>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M3 8h3.2L10 4.5v11L6.2 12H3V8Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M13 7.5a3.8 3.8 0 0 1 0 5M15.4 5.5a6.6 6.6 0 0 1 0 9"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <h3>{t.features.voiceTitle}</h3>
                </div>
                <p>{t.features.voiceCopy}</p>
              </div>

              <div className="utility-row">
                <div className="glyph-head">
                  <div className="glyph-mark" style={{ color: "var(--pp-ok)" }}>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M10 2.5 16.5 5v4.8c0 3.7-2.6 6.4-6.5 7.7-3.9-1.3-6.5-4-6.5-7.7V5L10 2.5Z"
                        fill="currentColor"
                        fillOpacity="0.14"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m7.3 10.2 1.8 1.8 3.6-3.8"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <h3>{t.features.privacyTitle}</h3>
                </div>
                <p>{t.features.privacyCopy}</p>
              </div>
            </Paper>
          </div>
        </div>
      </div>
    </section>
  );
}
