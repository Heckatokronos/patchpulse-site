"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export function MiniClashPreview({ cupTitle }: { cupTitle: string }) {
  const [midTaken, setMidTaken] = useState(false);

  function jumpToLfg() {
    window.dispatchEvent(new CustomEvent("pp:switch-preview-tab", { detail: "lfg" }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <Paper
      aria-label="Мини-превью карточки Clash в Discord"
      sx={{
        bgcolor: "var(--pp-chat-bg)",
        border: "1px solid var(--pp-line-hi)",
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
          label="🔊 Clash-Voice · Автособытие"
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
              "&.Mui-disabled": { bgcolor: "#248046", color: "#f2f3f5", opacity: 0.92 },
            }}
          >
            Занято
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
              <span className="dc-mention">@Ты</span>
            ) : (
              <em style={{ color: "#949ba4" }}>свободно</em>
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
              ...(midTaken
                ? {}
                : {
                    bgcolor: "#383c47",
                    color: "#f2f3f5",
                    "&:hover": { bgcolor: "#464b59" },
                  }),
            }}
          >
            {midTaken ? "Освободить" : "Занять"}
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
              "&.Mui-disabled": { bgcolor: "#248046", color: "#f2f3f5", opacity: 0.92 },
            }}
          >
            Занято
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
          Собрано {midTaken ? 4 : 3}/5 · Напоминание перед стартом
        </Typography>
        <Button
          size="small"
          variant="text"
          onClick={jumpToLfg}
          sx={{ p: 0, minWidth: "auto", fontSize: "0.74rem", color: "primary.main" }}
        >
          Открыть полную карточку ↑
        </Button>
      </Box>
    </Paper>
  );
}
