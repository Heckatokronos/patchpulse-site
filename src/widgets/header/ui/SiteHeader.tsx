"use client";

import React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Toolbar from "@mui/material/Toolbar";
import { DISCORD_INVITE_URL, DiscordIcon } from "@/shared";

interface SiteHeaderProps {
  version: string;
}

export function SiteHeader({ version }: SiteHeaderProps) {
  return (
    <AppBar
      position="sticky"
      color="transparent"
      sx={{
        bgcolor: "rgba(13, 16, 22, 0.88)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--pp-line)",
      }}
    >
      <Toolbar
        disableGutters
        className="wrap topbar-inner"
        sx={{ minHeight: { xs: "56px !important", sm: "60px !important" } }}
      >
        <a href="#top" className="brand">
          <span className="brand-logo">
            <img src="/assets/logo.svg" alt="PatchPulse" />
          </span>
          <span>PatchPulse</span>
          <span className="ver-label">{version}</span>
        </a>

        <Box component="nav" className="nav" aria-label="Навигация">
          <a href="#features">Функции</a>
          <a href="#tts">Озвучка</a>
          <a href="#commands">Команды</a>
          <a href="#blog">Обновления</a>
          <a href="#install">Установка</a>
        </Box>

        <Button
          variant="contained"
          size="small"
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          startIcon={<DiscordIcon size={14} />}
          sx={{
            bgcolor: "#eef1f6",
            color: "#0d1016",
            px: { xs: 1.25, sm: 1.5 },
            py: 0.75,
            fontSize: { xs: "0.78rem", sm: "0.82rem" },
            "&:hover": { bgcolor: "#ffffff" },
          }}
        >
          Добавить бота
        </Button>
      </Toolbar>
    </AppBar>
  );
}
