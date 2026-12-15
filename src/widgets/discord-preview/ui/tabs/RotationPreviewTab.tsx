"use client";

import React from "react";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import type { PublicRotation } from "@/entities/bot";
import { useLocale } from "@/shared/lib/i18n";
import { dcCardSx, dcDividerSx } from "../styles";

interface RotationPreviewTabProps {
  rotation: PublicRotation | null;
}

export function RotationPreviewTab({ rotation }: RotationPreviewTabProps) {
  const { t } = useLocale();

  return (
    <Paper className="dc-card" sx={dcCardSx("var(--pp-lol)")}>
      <div>
        <div className="dc-sub">League of Legends • Data Dragon</div>
        <div className="dc-title">{t.preview.rotationTitle}</div>
      </div>

      <Divider sx={dcDividerSx} />

      {rotation ? (
        <>
          <div className="dc-text">
            <strong>
              {t.preview.rotationMainPool} ({rotation.free_champions.length}):
            </strong>
            <div>{rotation.free_champions.join(", ")}</div>
          </div>
          {rotation.new_player_champions.length > 0 && (
            <>
              <Divider sx={dcDividerSx} />
              <div className="dc-text">
                <strong>
                  {t.preview.rotationNewPlayers} ({rotation.new_player_champions.length}
                  {rotation.max_new_player_level
                    ? `${t.preview.rotationUpToLvlPrefix}${rotation.max_new_player_level}${t.preview.rotationUpToLvlSuffix}`
                    : ""}
                  ):
                </strong>
                <div>{rotation.new_player_champions.join(", ")}</div>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="dc-text">{t.preview.rotationEmpty}</div>
      )}
    </Paper>
  );
}
