"use client";

import React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import { useOverview } from "@/entities/bot";
import { LocaleSwitcher } from "@/features/locale-switcher";
import { ThemeSwitcher } from "@/features/theme-switcher";
import { DISCORD_INVITE_URL, DiscordIcon } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

export function SiteHeader() {
  const { t } = useLocale();
  const { overview } = useOverview();
  const version = overview.bot.version;

  return (
    <AppBar
      position="sticky"
      color="transparent"
      sx={{
        bgcolor: "var(--pp-header-bg)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--pp-line)",
      }}
    >
      <Toolbar
        disableGutters
        className="wrap topbar-inner"
        sx={{ minHeight: { xs: "56px !important", sm: "60px !important" } }}
      >
        <a href="#top" className="brand" aria-label="PatchPulse">
          <span className="brand-logo">
            <img src="/assets/logo.svg" alt="PatchPulse" width={28} height={28} decoding="async" />
          </span>
          <span className="brand-name">PatchPulse</span>
          <span className="ver-label">{version}</span>
        </a>

        <Box component="nav" className="nav" aria-label={t.nav.ariaLabel}>
          <a href="#features">{t.nav.features}</a>
          <a href="#tts">{t.nav.tts}</a>
          <a href="#commands">{t.nav.commands}</a>
          <a href="#blog">{t.nav.blog}</a>
          <a href="#install">{t.nav.install}</a>
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexShrink: 0 }}>
          <ThemeSwitcher />
          <LocaleSwitcher />
          <Button
            variant="contained"
            size="small"
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<DiscordIcon size={14} />}
            sx={{
              bgcolor: "var(--pp-cta-bg)",
              color: "var(--pp-cta-fg)",
              px: { xs: 1.2, sm: 1.5 },
              py: 0.7,
              fontSize: { xs: "0.76rem", sm: "0.82rem" },
              "&:hover": { bgcolor: "var(--pp-cta-hover)" },
            }}
          >
            {t.nav.addBot}
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
