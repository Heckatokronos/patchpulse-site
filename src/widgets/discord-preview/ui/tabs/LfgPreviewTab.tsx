"use client";

import React from "react";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { SELF_MARKER, useLfgRoles } from "@/features/clash-lfg";
import { useLocale } from "@/shared/lib/i18n";
import { dcBtnSx, dcCardSx, dcDividerSx } from "../styles";

interface LfgPreviewTabProps {
  cupTitle: string;
}

export function LfgPreviewTab({ cupTitle }: LfgPreviewTabProps) {
  const { t } = useLocale();
  const { roles, filledCount, toggleRole, leaveRoster } = useLfgRoles();

  return (
    <Paper className="dc-card" sx={dcCardSx(filledCount === 5 ? "#4ade80" : "var(--pp-teal)")}>
      <div aria-live="polite">
        <div className="dc-sub">
          {t.preview.lfgSubPrefix} {filledCount}/5
        </div>
        <div className="dc-title">⚔️ {cupTitle}</div>
        <div className="dc-text" style={{ marginTop: 4 }}>
          {filledCount === 5 ? (
            <strong>{t.preview.lfgFullMsg}</strong>
          ) : (
            <>
              {t.preview.lfgHintBefore}
              <strong>{t.preview.lfgHintStrong}</strong>
              {t.preview.lfgHintAfter}
            </>
          )}
        </div>
      </div>

      <Divider sx={dcDividerSx} />

      {roles.map((r) => {
        const isMine = r.user === SELF_MARKER;
        const isOtherTaken = r.user !== null && !isMine;
        const displayUser = isMine ? t.common.youMention : r.user;
        return (
          <div className="dc-row-split" key={r.code}>
            <div className="dc-text">
              <strong>{r.label}</strong> ·{" "}
              {displayUser ? (
                <span className="dc-mention">{displayUser}</span>
              ) : (
                <em style={{ color: "#b5bac1" }}>{t.common.freeSlot}</em>
              )}
            </div>
            <Button
              size="small"
              variant="contained"
              className="pp-pressable"
              color={r.user ? "success" : "inherit"}
              aria-pressed={isMine}
              disabled={isOtherTaken}
              onClick={() => toggleRole(r.code)}
              sx={
                r.user
                  ? {
                      px: 1.35,
                      py: 0.4,
                      fontSize: "0.75rem",
                      minWidth: 78,
                      borderRadius: "5px",
                      "&.Mui-disabled": { bgcolor: "#248046", color: "#ffffff", opacity: 0.92 },
                    }
                  : dcBtnSx
              }
            >
              {r.user ? (isMine ? t.common.release : t.common.taken) : t.common.claim}
            </Button>
          </div>
        );
      })}

      <Divider sx={dcDividerSx} />

      <Stack direction="row">
        <Button
          size="small"
          variant="contained"
          color="error"
          onClick={leaveRoster}
          sx={{ px: 1.5, py: 0.5, fontSize: "0.76rem", borderRadius: "5px" }}
        >
          {t.preview.lfgLeave}
        </Button>
      </Stack>
    </Paper>
  );
}
