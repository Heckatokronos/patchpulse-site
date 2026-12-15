"use client";

import React, { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { useLocale } from "@/shared/lib/i18n";
import { BOT_COMMANDS, COMMAND_FILTER_KEYS, type CommandCategory } from "../model/commands";

export function CommandsDirectory() {
  const { t } = useLocale();
  const [cat, setCat] = useState<CommandCategory>("all");
  const visible = useMemo(
    () => (cat === "all" ? BOT_COMMANDS : BOT_COMMANDS.filter((c) => c.cat === cat)),
    [cat],
  );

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
            <Tab key={key} value={key} label={t.commands.filters[key]} />
          ))}
        </Tabs>
      </Box>

      <Box className="cmd-table">
        {visible.map((c) => (
          <Box className="cmd-row" key={c.name}>
            <span className="cmd-name">{c.name}</span>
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
        ))}
      </Box>
    </>
  );
}
