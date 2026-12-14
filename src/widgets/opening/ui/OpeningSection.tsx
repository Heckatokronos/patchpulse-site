"use client";

import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { formatUptime, type PublicOverview } from "@/entities/bot";
import { DISCORD_INVITE_URL, DiscordIcon } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

interface OpeningSectionProps {
  overview: PublicOverview;
  previewSlot: React.ReactNode;
}

export function OpeningSection({ overview, previewSlot }: OpeningSectionProps) {
  const { locale, t } = useLocale();
  const isLive = overview.source === "live";
  const sourcesOk =
    overview.bot.riot_key_ok &&
    (!overview.bot.deadlock_checked ||
      overview.bot.deadlock_rss_ok ||
      overview.bot.deadlock_steam_ok);

  return (
    <>
      <section className="opening">
        <div className="wrap opening-grid">
          <div>
            <Box className="opening-pill">
              <span className={`opening-pill-dot${isLive ? " is-live" : ""}`} aria-hidden="true" />
              <span>
                {isLive
                  ? `${t.opening.tagLivePrefix} ${formatUptime(overview.bot.uptime_secs, locale)}`
                  : t.opening.tagDemo}
              </span>
            </Box>
            <h1>{t.opening.h1}</h1>
            <p className="opening-copy">{t.opening.copy}</p>
            <Stack direction="row" spacing={1.25} useFlexGap sx={{ mb: 3.5, flexWrap: "wrap" }}>
              <Button
                variant="contained"
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<DiscordIcon size={16} />}
                sx={{
                  bgcolor: "var(--pp-cta-bg)",
                  color: "var(--pp-cta-fg)",
                  px: 2.75,
                  py: 1.25,
                  fontSize: "0.9rem",
                  "&:hover": { bgcolor: "var(--pp-cta-hover)" },
                }}
              >
                {t.opening.addDiscord}
              </Button>
              <Button
                variant="contained"
                href="#commands"
                sx={{
                  bgcolor: "var(--pp-panel-hi)",
                  color: "text.primary",
                  px: 2.5,
                  py: 1.25,
                  fontSize: "0.9rem",
                  "&:hover": {
                    bgcolor: "var(--pp-primary-container)",
                    color: "var(--pp-on-primary-container)",
                  },
                }}
              >
                {t.opening.commandsBtn}
              </Button>
            </Stack>
            <div className="game-strip">
              <span className="game-chip">
                <span className="game-dot" style={{ background: "var(--pp-lol)" }} /> League of
                Legends
              </span>
              <span className="game-chip">
                <span className="game-dot" style={{ background: "var(--pp-deadlock)" }} /> Deadlock
              </span>
              <span className="game-chip">
                <span className="game-dot" style={{ background: "var(--pp-cs2)" }} />{" "}
                Counter-Strike 2
              </span>
            </div>
          </div>

          {previewSlot}
        </div>
      </section>

      <div className="wrap">
        <div className="facts-row">
          <Paper className="fact-item" sx={{ bgcolor: "var(--pp-surface-low)" }}>
            <div className="fact-num">
              {isLive
                ? formatUptime(overview.bot.uptime_secs, locale)
                : t.opening.factUptimeDemo}
            </div>
            <div className="fact-cap">
              {isLive ? t.opening.factUptimeLiveCap : t.opening.factUptimeDemoCap}
            </div>
          </Paper>
          <Paper className="fact-item" sx={{ bgcolor: "var(--pp-surface-low)" }}>
            <div className="fact-num">
              {isLive ? `${overview.bot.guilds_count}` : t.opening.factGuildsDemo}
            </div>
            <div className="fact-cap">
              {isLive ? t.opening.factGuildsLiveCap : t.opening.factGuildsDemoCap}
            </div>
          </Paper>
          <Paper className="fact-item" sx={{ bgcolor: "var(--pp-surface-low)" }}>
            <div className="fact-num">
              {isLive
                ? sourcesOk
                  ? t.opening.factSourcesOk
                  : t.opening.factSourcesFail
                : t.opening.factSourcesDemo}
            </div>
            <div className="fact-cap">
              {isLive
                ? `${t.opening.factCyclesPrefix} ${overview.bot.poll_cycles}`
                : t.opening.factCommandsDemoCap}
            </div>
          </Paper>
          <Paper className="fact-item" sx={{ bgcolor: "var(--pp-surface-low)" }}>
            <div className="fact-num">{t.opening.factNoLogsTitle}</div>
            <div className="fact-cap">{t.opening.factNoLogsCap}</div>
          </Paper>
        </div>
      </div>
    </>
  );
}
