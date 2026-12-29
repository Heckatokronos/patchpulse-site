"use client";

import React from "react";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import { useOverview } from "@/entities/bot";
import { MiniClashPreview } from "@/features/clash-lfg";
import { DocumentIcon, ShieldCheckIcon, TrophyIcon, VolumeIcon } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { PatchAnatomyGraphic } from "./PatchAnatomyGraphic";

export function FeaturesShowcase({
  onOpenFullLfg,
  onOpenProfile,
}: {
  onOpenFullLfg?: () => void;
  onOpenProfile?: () => void;
} = {}) {
  const { t } = useLocale();
  const { overview } = useOverview();
  const nextCupTitle = overview.clash[0]?.cup_title ?? t.features.defaultMiniCup;

  return (
    <section id="features" className="band">
      <div className="wrap">
        <div className="band-head">
          <div>
            <div className="section-kicker">{t.features.kicker}</div>
            <h2>{t.features.heading}</h2>
          </div>
          <p>{t.features.sub}</p>
        </div>

        <div className="showcase-stack">
          <Paper
            component="article"
            className="spotlight-block"
            sx={{
              bgcolor: "var(--pp-panel)",
              borderRadius: "var(--pp-corner)",
            }}
          >
            <div>
              <div className="glyph-head">
                <div className="glyph-mark" style={{ color: "var(--pp-lol)" }}>
                  <DocumentIcon size={16} />
                </div>
                <h3>{t.features.spotlightTitle}</h3>
              </div>
              <p>{t.features.spotlightCopy}</p>
              <div className="muted-line">{t.features.spotlightMuted}</div>
            </div>

            <div className="spotlight-media">
              <PatchAnatomyGraphic />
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
                    <TrophyIcon size={16} />
                  </div>
                  <h3>{t.features.clashTitle}</h3>
                </div>
                <p>{t.features.clashCopy}</p>
              </div>

              <MiniClashPreview cupTitle={nextCupTitle} onOpenFullCard={onOpenFullLfg} />
            </Paper>

            <Paper
              className="utility-column"
              sx={{
                bgcolor: "var(--pp-panel)",
                borderRadius: "var(--pp-corner)",
              }}
            >
              <div className="utility-row">
                <div className="glyph-head">
                  <div className="glyph-mark" style={{ color: "var(--pp-gold)" }}>
                    <VolumeIcon size={16} />
                  </div>
                  <h3>{t.features.voiceTitle}</h3>
                </div>
                <p>{t.features.voiceCopy}</p>
              </div>

              <div className="utility-row">
                <div className="glyph-head">
                  <div className="glyph-mark" style={{ color: "var(--pp-ok)" }}>
                    <ShieldCheckIcon size={16} />
                  </div>
                  <h3>{t.features.privacyTitle}</h3>
                </div>
                <p>{t.features.privacyCopy}</p>
                {onOpenProfile && (
                  <Button
                    size="small"
                    variant="text"
                    className="profile-jump-btn pp-pressable"
                    onClick={onOpenProfile}
                  >
                    {t.features.openProfilePreview}
                  </Button>
                )}
              </div>
            </Paper>
          </div>
        </div>
      </div>
    </section>
  );
}
