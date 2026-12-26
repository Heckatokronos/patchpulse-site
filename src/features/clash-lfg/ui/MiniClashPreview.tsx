"use client";

import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { VolumeIcon } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { SELF_MARKER, useLfgRoles } from "../model/useLfgRoles";

const MINI_ROLE_CODES = ["top", "mid", "bot"] as const;

const slotBtnBaseSx = {
  minWidth: 74,
  py: 0.25,
  px: 1.2,
  fontSize: "0.74rem",
  borderRadius: "5px",
};

const disabledTakenBtnSx = {
  ...slotBtnBaseSx,
  "&.Mui-disabled": { bgcolor: "#248046", color: "#f2f3f5", opacity: 0.92 },
};

const openSlotBtnSx = {
  ...slotBtnBaseSx,
  bgcolor: "#383c47",
  color: "#f2f3f5",
  "&:hover": { bgcolor: "#464b59" },
};

export function MiniClashPreview({
  cupTitle,
  onOpenFullCard,
}: {
  cupTitle: string;
  onOpenFullCard?: () => void;
}) {
  const { t } = useLocale();
  const { roles, filledCount, toggleRole } = useLfgRoles();

  const visibleRows = MINI_ROLE_CODES.map((code) => roles.find((r) => r.code === code)).filter(
    (r): r is NonNullable<typeof r> => r !== undefined,
  );

  function jumpToLfg() {
    if (onOpenFullCard) {
      onOpenFullCard();
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <Paper
      aria-label={t.features.miniClashAria}
      sx={{
        bgcolor: "var(--pp-chat-bg)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderLeft: "3px solid var(--pp-teal)",
        borderRadius: "8px",
        p: "13px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 1.1,
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
      >
        <Typography sx={{ fontSize: "0.84rem", fontWeight: 600, color: "#f2f3f5" }}>
          🏆 {cupTitle}
        </Typography>
        <Chip
          size="small"
          icon={<VolumeIcon size={13} />}
          label={t.features.miniClashChip}
          sx={{
            height: 22,
            fontFamily: "var(--pp-font-mono), monospace",
            fontSize: "0.7rem",
            bgcolor: "rgba(255,255,255,0.06)",
            color: "#949ba4",
            "& .MuiChip-icon": {
              color: "var(--pp-teal)",
              ml: "8px",
              mr: "-2px",
            },
          }}
        />
      </Stack>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />

      <Stack spacing={0.8}>
        {visibleRows.map((row) => {
          const isMine = row.user === SELF_MARKER;
          const isOtherTaken = row.user !== null && !isMine;
          const displayUser = isMine ? t.common.youMention : row.user;
          return (
            <Stack
              key={row.code}
              direction="row"
              spacing={1}
              sx={{ alignItems: "center", justifyContent: "space-between" }}
            >
              <Typography sx={{ fontSize: "0.8rem", color: "#dbdee1" }}>
                <strong>{row.label}</strong> ·{" "}
                {displayUser ? (
                  <span className="dc-mention">{displayUser}</span>
                ) : (
                  <em style={{ color: "#949ba4" }}>{t.common.freeSlot}</em>
                )}
              </Typography>
              {isOtherTaken ? (
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  disabled
                  sx={disabledTakenBtnSx}
                >
                  {t.common.taken}
                </Button>
              ) : (
                <Button
                  size="small"
                  variant="contained"
                  className="pp-pressable"
                  color={isMine ? "success" : "inherit"}
                  aria-pressed={isMine}
                  onClick={() => toggleRole(row.code)}
                  sx={isMine ? slotBtnBaseSx : openSlotBtnSx}
                >
                  {isMine ? t.common.release : t.common.claim}
                </Button>
              )}
            </Stack>
          );
        })}
      </Stack>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography sx={{ fontSize: "0.74rem", color: "#949ba4" }}>
          {t.features.miniClashCountPrefix} {filledCount}
          {t.features.miniClashCountSuffix}
        </Typography>
        <Button
          size="small"
          variant="text"
          onClick={jumpToLfg}
          sx={{ p: 0, minWidth: "auto", fontSize: "0.74rem", color: "#7cc4fa" }}
        >
          {t.features.miniClashOpenFull}
        </Button>
      </Box>
    </Paper>
  );
}
