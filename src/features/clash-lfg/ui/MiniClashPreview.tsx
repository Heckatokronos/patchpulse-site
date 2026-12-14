"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useLocale } from "@/shared/lib/i18n";

export function MiniClashPreview({ cupTitle }: { cupTitle: string }) {
  const { t } = useLocale();
  const [midTaken, setMidTaken] = useState(false);

  function jumpToLfg() {
    window.dispatchEvent(new CustomEvent("pp:switch-preview-tab", { detail: "lfg" }));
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
          label={t.features.miniClashChip}
          sx={{
            height: 22,
            fontFamily: "var(--pp-font-mono), monospace",
            fontSize: "0.7rem",
            bgcolor: "rgba(255,255,255,0.06)",
            color: "#949ba4",
          }}
        />
      </Stack>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />

      <Stack spacing={0.8}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <Typography sx={{ fontSize: "0.8rem", color: "#dbdee1" }}>
            <strong>🛡️ Top</strong> · <span className="dc-mention">@AevaStyleLol</span>
          </Typography>
          <Button
            size="small"
            variant="contained"
            color="success"
            disabled
            sx={{
              minWidth: 74,
              py: 0.25,
              px: 1.2,
              fontSize: "0.74rem",
              borderRadius: "5px",
              "&.Mui-disabled": { bgcolor: "#248046", color: "#f2f3f5", opacity: 0.92 },
            }}
          >
            {t.common.taken}
          </Button>
        </Stack>

        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <Typography sx={{ fontSize: "0.8rem", color: "#dbdee1" }}>
            <strong>⚡ Mid</strong> ·{" "}
            {midTaken ? (
              <span className="dc-mention">{t.common.youMention}</span>
            ) : (
              <em style={{ color: "#949ba4" }}>{t.common.freeSlot}</em>
            )}
          </Typography>
          <Button
            size="small"
            variant="contained"
            color={midTaken ? "success" : "inherit"}
            onClick={() => setMidTaken((v) => !v)}
            sx={{
              minWidth: 74,
              py: 0.25,
              px: 1.2,
              fontSize: "0.74rem",
              borderRadius: "5px",
              ...(midTaken
                ? {}
                : {
                    bgcolor: "#383c47",
                    color: "#f2f3f5",
                    "&:hover": { bgcolor: "#464b59" },
                  }),
            }}
          >
            {midTaken ? t.common.release : t.common.claim}
          </Button>
        </Stack>

        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <Typography sx={{ fontSize: "0.8rem", color: "#dbdee1" }}>
            <strong>🏹 Bot</strong> · <span className="dc-mention">@JinxEnjoyer</span>
          </Typography>
          <Button
            size="small"
            variant="contained"
            color="success"
            disabled
            sx={{
              minWidth: 74,
              py: 0.25,
              px: 1.2,
              fontSize: "0.74rem",
              borderRadius: "5px",
              "&.Mui-disabled": { bgcolor: "#248046", color: "#f2f3f5", opacity: 0.92 },
            }}
          >
            {t.common.taken}
          </Button>
        </Stack>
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
          {t.features.miniClashCountPrefix} {midTaken ? 4 : 3}
          {t.features.miniClashCountSuffix}
        </Typography>
        <Button
          size="small"
          variant="text"
          onClick={jumpToLfg}
          sx={{ p: 0, minWidth: "auto", fontSize: "0.74rem", color: "primary.main" }}
        >
          {t.features.miniClashOpenFull}
        </Button>
      </Box>
    </Paper>
  );
}
