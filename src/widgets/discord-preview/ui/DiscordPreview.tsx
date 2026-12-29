"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import {
  formatRelativeSeconds,
  useClockUnix,
  useOverview,
  type PublicArticle,
} from "@/entities/bot";
import { GAME_META, SafeMarkdown } from "@/entities/news";
import { GAME_KEYS, safeHttpUrl, type GameKey } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { dcCardSx } from "./styles";
import { NewsPreviewTab } from "./tabs/NewsPreviewTab";

function TabLoadingSkeleton() {
  return (
    <Paper className="dc-card" sx={dcCardSx("var(--pp-teal)")} aria-busy="true">
      <Stack spacing={1}>
        <Skeleton variant="text" width="38%" height={18} sx={{ bgcolor: "rgba(255,255,255,0.08)" }} />
        <Skeleton variant="text" width="66%" height={26} sx={{ bgcolor: "rgba(255,255,255,0.1)" }} />
        <Skeleton
          variant="rounded"
          height={92}
          sx={{ bgcolor: "rgba(255,255,255,0.06)", borderRadius: "8px" }}
        />
        <Skeleton variant="text" width="84%" height={18} sx={{ bgcolor: "rgba(255,255,255,0.08)" }} />
      </Stack>
    </Paper>
  );
}

const LazyModal = dynamic(
  () => import("@/shared/ui/Modal").then((mod) => mod.Modal),
  { ssr: false },
);

const LfgPreviewTab = dynamic(
  () => import("./tabs/LfgPreviewTab").then((mod) => mod.LfgPreviewTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> },
);

const ProfilePreviewTab = dynamic(
  () => import("./tabs/ProfilePreviewTab").then((mod) => mod.ProfilePreviewTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> },
);

const StatusPreviewTab = dynamic(
  () => import("./tabs/StatusPreviewTab").then((mod) => mod.StatusPreviewTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> },
);

const RotationPreviewTab = dynamic(
  () => import("./tabs/RotationPreviewTab").then((mod) => mod.RotationPreviewTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> },
);

const ClashPreviewTab = dynamic(
  () => import("./tabs/ClashPreviewTab").then((mod) => mod.ClashPreviewTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> },
);

export type PreviewTab = "news" | "profile" | "lfg" | "status" | "rotation" | "clash";

const TAB_ORDER: readonly PreviewTab[] = ["news", "profile", "lfg", "status", "rotation", "clash"];

const SLASH_CMD_BY_TAB: Record<PreviewTab, string | null> = {
  news: null,
  profile: "/profile lol",
  lfg: "/clash_lfg",
  status: "/status",
  rotation: "/rotation",
  clash: "/clash",
};

function PreviewTimestamp({
  source,
  isStale,
  fetchedAtUnix,
}: {
  source: "live" | "fallback";
  isStale: boolean;
  fetchedAtUnix: number;
}) {
  const { locale, t } = useLocale();
  const clockUnix = useClockUnix();
  return (
    <span className="msg-time">
      {source === "live"
        ? `${isStale ? t.preview.staleMode : t.preview.botDataPrefix} ${formatRelativeSeconds(fetchedAtUnix, locale, clockUnix)}`
        : t.preview.demoMode}
    </span>
  );
}

export interface DiscordPreviewProps {
  activeTab?: PreviewTab;
  onTabChange?: (next: PreviewTab) => void;
  activeGame?: GameKey;
  onGameChange?: (next: GameKey) => void;
  containerRef?: React.Ref<HTMLDivElement>;
  omitAnchorId?: boolean;
}

export function DiscordPreview({
  activeTab,
  onTabChange,
  activeGame,
  onGameChange,
  containerRef,
  omitAnchorId = false,
}: DiscordPreviewProps = {}) {
  const { t } = useLocale();
  const { overview, localeSyncError, retryLocaleSync } = useOverview();
  const [internalTab, setInternalTab] = useState<PreviewTab>("news");
  const [tabDir, setTabDir] = useState<1 | -1>(1);
  const [hasSwitched, setHasSwitched] = useState(false);
  const tab = activeTab ?? internalTab;
  const setTab = onTabChange ?? setInternalTab;

  const [internalGame, setInternalGame] = useState<GameKey>(
    () => GAME_KEYS.find((g) => overview.news[g].length > 0) ?? GAME_KEYS[0],
  );
  const game = activeGame ?? internalGame;
  const setGame = onGameChange ?? setInternalGame;
  const [modalArticle, setModalArticle] = useState<PublicArticle | null>(null);
  const prevTabRef = useRef<PreviewTab>(tab);
  const prevGameRef = useRef<GameKey>(game);

  useEffect(() => {
    const prevTab = prevTabRef.current;
    const prevGame = prevGameRef.current;
    if (prevTab !== tab) {
      setTabDir(TAB_ORDER.indexOf(tab) >= TAB_ORDER.indexOf(prevTab) ? 1 : -1);
      setHasSwitched(true);
      prevTabRef.current = tab;
    }
    if (prevGame !== game) {
      if (prevTab === "news" && tab === "news") {
        setTabDir(GAME_KEYS.indexOf(game) >= GAME_KEYS.indexOf(prevGame) ? 1 : -1);
      }
      setHasSwitched(true);
      prevGameRef.current = game;
    }
  }, [tab, game]);

  function handleTabSelect(next: PreviewTab) {
    if (next === tab) return;
    setTabDir(TAB_ORDER.indexOf(next) >= TAB_ORDER.indexOf(tab) ? 1 : -1);
    setHasSwitched(true);
    setTab(next);
  }

  function handleGameSelect(nextGame: GameKey) {
    if (tab === "news") {
      if (nextGame === game) return;
      setTabDir(GAME_KEYS.indexOf(nextGame) >= GAME_KEYS.indexOf(game) ? 1 : -1);
    } else {
      setTabDir(-1);
      setTab("news");
    }
    setHasSwitched(true);
    setGame(nextGame);
  }

  const slashCmd = SLASH_CMD_BY_TAB[tab];
  const slashHint = slashCmd ?? t.preview.hintAutoPost;
  const activeArticle: PublicArticle | null = overview.news[game][0] ?? null;
  const nextCupTitle = overview.clash[0]?.cup_title ?? t.preview.lfgDefaultCup;
  const modalArticleHref = modalArticle ? safeHttpUrl(modalArticle.url) : null;
  const modalArticleBody = modalArticle
    ? modalArticle.full_description || modalArticle.description
    : "";

  const isStale = overview.source === "live" && Boolean(overview.stale);
  const isLive = overview.source === "live" && !isStale;
  const statusDotClass = `chat-status-dot${isLive ? " is-live" : isStale ? " is-stale" : ""}`;
  const statusDotLabel = isLive
    ? t.preview.statusDotLive
    : isStale
      ? t.preview.statusDotStale
      : t.preview.statusDotDemo;

  return (
    <>
      <div ref={containerRef} id={omitAnchorId ? undefined : "live-preview"} className="preview-stage">
        {tab === "news" && (
          <div className="game-rail">
            <span className="game-rail-label">{t.preview.gamesRailLabel}</span>
            <div className="game-rail-list" role="group" aria-label={t.preview.gamesRailAria}>
              {GAME_KEYS.map((g) => {
                const active = game === g;
                return (
                  <button
                    key={g}
                    type="button"
                    className="game-pill pp-pressable"
                    aria-pressed={active}
                    onClick={() => handleGameSelect(g)}
                  >
                    <span
                      className="game-pill-dot"
                      style={{ background: GAME_META[g].borderVar }}
                      aria-hidden="true"
                    />
                    <span>{GAME_META[g].label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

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
              <span
                className={statusDotClass}
                role="img"
                aria-label={statusDotLabel}
                title={statusDotLabel}
              />
            </span>

            <Tabs
              value={tab}
              onChange={(_, next) => handleTabSelect(next as PreviewTab)}
              variant="scrollable"
              scrollButtons={false}
              aria-label={t.preview.tabsAriaLabel}
              sx={{
                "& .MuiTabs-flexContainer": { gap: 0.5 },
                "& .MuiTab-root": {
                  color: "#b5bac1",
                  transition: "background-color 150ms ease, color 150ms ease",
                  "&.Mui-selected": {
                    bgcolor: "#2b303c",
                    color: "#ffffff",
                  },
                },
              }}
            >
              <Tab id="preview-tab-news" aria-controls="preview-tabpanel" value="news" label={t.preview.tabNews} />
              <Tab id="preview-tab-profile" aria-controls="preview-tabpanel" value="profile" label="/profile" />
              <Tab id="preview-tab-lfg" aria-controls="preview-tabpanel" value="lfg" label="/clash_lfg" />
              <Tab id="preview-tab-status" aria-controls="preview-tabpanel" value="status" label="/status" />
              <Tab id="preview-tab-rotation" aria-controls="preview-tabpanel" value="rotation" label="/rotation" />
              <Tab id="preview-tab-clash" aria-controls="preview-tabpanel" value="clash" label="/clash" />
            </Tabs>
          </Box>

          <Box
            className="chat-body"
            role="tabpanel"
            id="preview-tabpanel"
            aria-labelledby={`preview-tab-${tab}`}
          >
            {localeSyncError && (
              <div className="dc-sync-alert" role="status">
                <span>{t.preview.localeSyncError}</span>
                <Button
                  size="small"
                  variant="text"
                  onClick={retryLocaleSync}
                  sx={{ p: "2px 8px", minWidth: "auto", fontSize: "0.72rem", color: "#fbbf24" }}
                >
                  {t.preview.retryBtn}
                </Button>
              </div>
            )}

            {slashCmd && (
              <div className="slash-ctx">
                <span>{t.preview.slashUsedBy}</span>
                <span className="slash-pill">{slashCmd}</span>
              </div>
            )}

            <div className="msg-head">
              <div className="msg-avatar">
                <img
                  src="/assets/logo.svg"
                  alt="PatchPulse"
                  width={34}
                  height={34}
                  decoding="async"
                />
              </div>
              <span className="msg-author">PatchPulse</span>
              <span className="bot-badge">{t.common.botBadge}</span>
              <PreviewTimestamp
                source={overview.source}
                isStale={isStale}
                fetchedAtUnix={overview.fetched_at_unix}
              />
            </div>

            <div
              key={tab === "news" ? `${tab}-${game}` : tab}
              className={hasSwitched ? "pp-tab-stage" : undefined}
              style={hasSwitched ? ({ "--tab-dir": tabDir } as React.CSSProperties) : undefined}
            >
              {tab === "news" && (
                <NewsPreviewTab
                  game={game}
                  article={activeArticle}
                  onOpenArticle={setModalArticle}
                />
              )}
              {tab === "profile" && <ProfilePreviewTab profile={overview.featured_profile} />}
              {tab === "lfg" && <LfgPreviewTab cupTitle={nextCupTitle} />}
              {tab === "status" && <StatusPreviewTab />}
              {tab === "rotation" && <RotationPreviewTab rotation={overview.rotation} />}
              {tab === "clash" && <ClashPreviewTab events={overview.clash} />}
            </div>
          </Box>

          <div className="chat-composer" aria-hidden="true">
            <span>{t.preview.composerPlaceholder}</span>
            <span className="chat-composer-hint">{slashHint}</span>
          </div>
        </Paper>
      </div>

      {modalArticle && (
        <LazyModal title={modalArticle.title} onClose={() => setModalArticle(null)}>
          <SafeMarkdown text={modalArticleBody} maxLines={160} />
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
        </LazyModal>
      )}
    </>
  );
}
