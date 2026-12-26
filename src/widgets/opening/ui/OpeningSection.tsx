"use client";

import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { formatUptime, useOverview } from "@/entities/bot";
import { DISCORD_INVITE_URL, DiscordIcon } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { SetupCopyChip } from "./SetupCopyChip";

interface OpeningSectionProps {
  previewSlot: React.ReactNode;
}

export function OpeningSection({ previewSlot }: OpeningSectionProps) {
  const { locale, t } = useLocale();
  const { overview } = useOverview();
  const isStale = overview.source === "live" && Boolean(overview.stale);
  const isLive = overview.source === "live" && !isStale;
  const hasPolled = overview.bot.poll_cycles > 0 && overview.bot.last_poll_unix !== null;
  const riotVerified = hasPolled && overview.status.updated_at_unix !== null;
  const steamVerified = hasPolled && overview.bot.deadlock_checked;

  const sourcesLabel =
    !riotVerified || !steamVerified
      ? t.opening.factSourcesPending
      : overview.bot.riot_key_ok &&
          (overview.bot.deadlock_steam_ok || overview.bot.deadlock_rss_ok)
        ? t.opening.factSourcesOk
        : t.opening.factSourcesFail;

  const pillLabel = isStale
    ? t.opening.tagStale
    : isLive
      ? overview.bot.uptime_secs > 0
        ? `${t.opening.tagLivePrefix} ${formatUptime(overview.bot.uptime_secs, locale)}`
        : t.opening.tagLiveOnline
      : t.opening.tagDemo;

  const liveSummary =
    overview.source === "live"
      ? `${t.opening.serversLabel} ${overview.bot.guilds_count} · ${sourcesLabel} · ${t.opening.factNoLogsCap.toLowerCase()}.`
      : t.opening.setupHint;

  return (
    <section className="opening">
      <div className="wrap opening-grid">
        <div>
          <Box className="opening-pill">
            <span
              className={`opening-pill-dot${isLive ? " is-live" : isStale ? " is-stale" : ""}`}
              aria-hidden="true"
            />
            <span>{pillLabel}</span>
          </Box>
          <h1>{t.opening.h1}</h1>
          <p className="opening-copy">{t.opening.copy}</p>
          <Stack direction="row" spacing={1.25} useFlexGap sx={{ mb: 2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              className="pp-pressable"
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
              className="pp-pressable"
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
          <SetupCopyChip />
          <p className="opening-note">{liveSummary}</p>
        </div>

        {previewSlot}
      </div>
    </section>
  );
}
