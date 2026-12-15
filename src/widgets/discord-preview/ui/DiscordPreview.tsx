"use client";

import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { formatRelativeSeconds, useOverview, type PublicArticle } from "@/entities/bot";
import { SafeMarkdown } from "@/entities/news";
import { GAME_KEYS, Modal, safeHttpUrl, type GameKey } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { ClashPreviewTab } from "./tabs/ClashPreviewTab";
import { LfgPreviewTab } from "./tabs/LfgPreviewTab";
import { NewsPreviewTab } from "./tabs/NewsPreviewTab";
import { RotationPreviewTab } from "./tabs/RotationPreviewTab";
import { StatusPreviewTab } from "./tabs/StatusPreviewTab";

type PreviewTab = "news" | "lfg" | "status" | "rotation" | "clash";

const SLASH_CMD_BY_TAB: Record<PreviewTab, string | null> = {
  news: null,
  lfg: "/clash_lfg",
  status: "/status",
  rotation: "/rotation",
  clash: "/clash",
};

export function DiscordPreview() {
  const { locale, t } = useLocale();
  const { overview } = useOverview();
  const [tab, setTab] = useState<PreviewTab>("news");
  const [game, setGame] = useState<GameKey>(
    () => GAME_KEYS.find((g) => overview.news[g].length > 0) ?? GAME_KEYS[0],
  );
  const [modalArticle, setModalArticle] = useState<PublicArticle | null>(null);

  useEffect(() => {
    const onSwitchTab = (e: Event) => {
      const custom = e as CustomEvent<PreviewTab>;
      if (custom.detail) setTab(custom.detail);
    };
    window.addEventListener("pp:switch-preview-tab", onSwitchTab);
    return () => window.removeEventListener("pp:switch-preview-tab", onSwitchTab);
  }, []);

  const slashCmd = SLASH_CMD_BY_TAB[tab];
  const slashHint = slashCmd ?? t.preview.hintAutoPost;
  const activeArticle: PublicArticle | null = overview.news[game][0] ?? null;
  const nextCupTitle = overview.clash[0]?.cup_title ?? t.preview.lfgDefaultCup;
  const modalArticleHref = modalArticle ? safeHttpUrl(modalArticle.url) : null;

  return (
    <>
      <Paper
        aria-label={t.preview.ariaLabel}
        className="chat-window"
        sx={{
          bgcolor: "var(--pp-chat-bg)",
          borderRadius: "24px",
          color: "#edf0f5",
        }}
      >
        <Box className="chat-bar">
          <span className="chat-channel">
            # patchpulse
            <Chip
              size="small"
              label={overview.source === "live" ? "live" : "demo"}
              sx={{
                height: 19,
                fontSize: "0.64rem",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                bgcolor:
                  overview.source === "live"
                    ? "rgba(74, 222, 128, 0.14)"
                    : "rgba(255, 255, 255, 0.06)",
                color: overview.source === "live" ? "#4ade80" : "#8c95a8",
                "& .MuiChip-label": { px: 0.75 },
              }}
            />
          </span>

          <Tabs
            value={tab}
            onChange={(_, next) => setTab(next as PreviewTab)}
            variant="scrollable"
            scrollButtons={false}
            aria-label={t.preview.tabsAriaLabel}
            sx={{
              "& .MuiTabs-flexContainer": { gap: 0.5 },
              "& .MuiTab-root": {
                color: "#8c95a8",
                "&.Mui-selected": {
                  bgcolor: "#2b303c",
                  color: "#ffffff",
                },
              },
            }}
          >
            <Tab value="news" label={t.preview.tabNews} />
            <Tab value="lfg" label="/clash_lfg" />
            <Tab value="status" label="/status" />
            <Tab value="rotation" label="/rotation" />
            <Tab value="clash" label="/clash" />
          </Tabs>
        </Box>

        <Box className="chat-body">
          {slashCmd && (
            <div className="slash-ctx">
              <span>{t.preview.slashUsedBy}</span>
              <span className="slash-pill">{slashCmd}</span>
            </div>
          )}

          <div className="msg-head">
            <div className="msg-avatar">
              <img src="/assets/logo.svg" alt="PatchPulse" />
            </div>
            <span className="msg-author">Patch Pulse</span>
            <span className="bot-badge">{t.common.botBadge}</span>
            <span className="msg-time">
              {overview.source === "live"
                ? `${t.preview.botDataPrefix} ${formatRelativeSeconds(overview.fetched_at_unix, locale)}`
                : t.preview.demoMode}
            </span>
          </div>

          {tab === "news" && (
            <NewsPreviewTab
              game={game}
              onSelectGame={setGame}
              article={activeArticle}
              onOpenArticle={setModalArticle}
            />
          )}
          {tab === "lfg" && <LfgPreviewTab cupTitle={nextCupTitle} />}
          {tab === "status" && <StatusPreviewTab />}
          {tab === "rotation" && <RotationPreviewTab rotation={overview.rotation} />}
          {tab === "clash" && <ClashPreviewTab events={overview.clash} />}
        </Box>

        <div className="chat-composer" aria-hidden="true">
          <span>{t.preview.composerPlaceholder}</span>
          <span className="chat-composer-hint">{slashHint}</span>
        </div>
      </Paper>

      {modalArticle && (
        <Modal title={modalArticle.title} onClose={() => setModalArticle(null)}>
          <SafeMarkdown text={modalArticle.full_description} maxLines={160} />
          {modalArticleHref && (
            <Box sx={{ mt: 1.5 }}>
              <Button
                variant="outlined"
                size="small"
                href={modalArticleHref}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ borderColor: "var(--pp-line-hi)", color: "text.primary" }}
              >
                {t.preview.openOriginal}
              </Button>
            </Box>
          )}
        </Modal>
      )}
    </>
  );
}
