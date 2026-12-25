"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { useLocale } from "@/shared/lib/i18n";
import { BOT_COMMANDS, COMMAND_FILTER_KEYS, type CommandCategory } from "../model/commands";

const srOnlySx = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

export function CommandsDirectory() {
  const { t } = useLocale();
  const [cat, setCat] = useState<CommandCategory>("all");
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visible = useMemo(
    () => (cat === "all" ? BOT_COMMANDS : BOT_COMMANDS.filter((c) => c.cat === cat)),
    [cat],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopyCommand(cmd: string) {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedName(cmd);
      timerRef.current = setTimeout(() => {
        setCopiedName(null);
        timerRef.current = null;
      }, 1600);
    } catch {
      // Clipboard API unavailable (non-HTTPS or blocked) — text remains selectable via .cmd-table
    }
  }

  return (
    <>
      <Box className="band-head">
        <Box>
          <Typography
            variant="h2"
            sx={{
              fontSize: "clamp(1.45rem, 2.4vw, 1.85rem)",
              fontWeight: 600,
              letterSpacing: "-0.025em",
              mb: 0.75,
            }}
          >
            {t.commands.heading}
          </Typography>
          <Typography sx={{ fontSize: "0.94rem", color: "text.secondary", maxWidth: 540 }}>
            {t.commands.sub}
          </Typography>
        </Box>

        <Tabs
          value={cat}
          onChange={(_, next) => setCat(next as CommandCategory)}
          variant="scrollable"
          scrollButtons={false}
          aria-label={t.commands.filterAria}
          sx={{
            bgcolor: "var(--pp-surface-low)",
            p: "4px",
            borderRadius: "999px",
            "& .MuiTabs-flexContainer": { gap: 0.5 },
            "& .MuiTab-root": {
              border: "none",
              px: 1.75,
              py: 0.65,
              fontSize: "0.82rem",
              borderRadius: "999px",
              "&.Mui-selected": {
                bgcolor: "var(--pp-primary-container)",
                color: "var(--pp-on-primary-container)",
              },
            },
          }}
        >
          {COMMAND_FILTER_KEYS.map((key) => (
            <Tab
              key={key}
              id={`cmd-tab-${key}`}
              aria-controls="cmd-tabpanel"
              value={key}
              label={t.commands.filters[key]}
            />
          ))}
        </Tabs>
      </Box>

      <Box component="span" role="status" aria-live="polite" sx={srOnlySx}>
        {copiedName ? `${copiedName}: ${t.commands.copiedCmd}` : ""}
      </Box>

      <Box
        className="cmd-table"
        role="tabpanel"
        id="cmd-tabpanel"
        aria-labelledby={`cmd-tab-${cat}`}
        data-allow-copy="true"
      >
        {visible.map((c) => {
          const isCopied = copiedName === c.name;
          return (
            <Box className="cmd-row" key={c.name}>
              <span className="cmd-name-wrap">
                <span className="cmd-name">{c.name}</span>
                <IconButton
                  size="small"
                  onClick={() => handleCopyCommand(c.name)}
                  aria-label={`${t.commands.copyCmd} ${c.name}`}
                  title={isCopied ? t.commands.copiedCmd : `${t.commands.copyCmd} ${c.name}`}
                  sx={{
                    width: 24,
                    height: 24,
                    color: isCopied ? "var(--pp-ok)" : "text.disabled",
                    borderRadius: "6px",
                    "&:hover": {
                      color: isCopied ? "var(--pp-ok)" : "text.primary",
                      bgcolor: "var(--pp-panel-hi)",
                    },
                  }}
                >
                  {isCopied ? (
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="m3.5 8.5 3 3 6-6.5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect
                        x="5.5"
                        y="5.5"
                        width="7.5"
                        height="7.5"
                        rx="1.5"
                        stroke="currentColor"
                        strokeWidth="1.35"
                      />
                      <path
                        d="M10.5 3.5h-6a1 1 0 0 0-1 1v6"
                        stroke="currentColor"
                        strokeWidth="1.35"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </IconButton>
              </span>
              <Chip
                size="small"
                label={t.commands.roles[c.roleKey]}
                variant="outlined"
                sx={{
                  height: 22,
                  width: "fit-content",
                  fontSize: "0.72rem",
                  borderColor:
                    c.roleKey === "admin" ? "rgba(240, 82, 82, 0.42)" : "var(--pp-line-hi)",
                  color: c.roleKey === "admin" ? "var(--pp-err)" : "text.disabled",
                }}
              />
              <span className="cmd-desc">{t.commands.descriptions[c.name] ?? ""}</span>
            </Box>
          );
        })}
      </Box>
    </>
  );
}
