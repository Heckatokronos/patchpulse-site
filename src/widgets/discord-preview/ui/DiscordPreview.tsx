"use client";

import React, { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import {
  formatDateTimeRu,
  formatRelativeSeconds,
  type GameKey,
  type PublicArticle,
  type PublicOverview,
} from "@/entities/bot";
import { formatCategoryBadge, GAME_META, SafeMarkdown } from "@/entities/news";
import { SELF_MARKER, useLfgRoles } from "@/features/clash-lfg";
import { Modal, safeHttpUrl, safeImageUrl } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

type PreviewTab = "news" | "lfg" | "status" | "rotation" | "clash";

const dcCardSx = (accentBorder: string) => ({
  bgcolor: "var(--pp-chat-card)",
  border: "1px solid rgba(255, 255, 255, 0.06)",
  borderLeft: `3px solid ${accentBorder}`,
  borderRadius: "8px",
  color: "#dbdee1",
});

const dcBtnSx = {
  bgcolor: "#383c47",
  color: "#f2f3f5",
  border: "1px solid rgba(255,255,255,0.08)",
  fontSize: "0.76rem",
  px: 1.35,
  py: 0.45,
  minWidth: "auto",
  borderRadius: "5px",
  "&:hover": { bgcolor: "#464b59" },
};

interface DiscordPreviewProps {
  initialOverview: PublicOverview;
}

export function DiscordPreview({ initialOverview }: DiscordPreviewProps) {
  const { locale, t } = useLocale();
  const [overview, setOverview] = useState<PublicOverview>(initialOverview);
  const [tab, setTab] = useState<PreviewTab>("news");
  const [game, setGame] = useState<GameKey>(() => {
    if (initialOverview.news.deadlock.length > 0) return "deadlock";
    if (initialOverview.news.lol.length > 0) return "lol";
    if (initialOverview.news.valorant.length > 0) return "valorant";
    if (initialOverview.news.overwatch2.length > 0) return "overwatch2";
    if (initialOverview.news.dota2.length > 0) return "dota2";
    return "cs2";
  });
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);
  const [modalArticle, setModalArticle] = useState<PublicArticle | null>(null);
  const loadedLocaleRef = useRef(locale);

  const { roles, filledCount, toggleRole, leaveRoster } = useLfgRoles();

  useEffect(() => {
    if (loadedLocaleRef.current === locale) return;
    loadedLocaleRef.current = locale;
    let cancelled = false;
    fetch(`/api/live?locale=${locale}`, { method: "GET", cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<PublicOverview>) : null))
      .then((next) => {
        if (!cancelled && next && next.bot) {
          setOverview(next);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    const onSwitchTab = (e: Event) => {
      const custom = e as CustomEvent<PreviewTab>;
      if (custom.detail) setTab(custom.detail);
    };
    window.addEventListener("pp:switch-preview-tab", onSwitchTab);
    return () => window.removeEventListener("pp:switch-preview-tab", onSwitchTab);
  }, []);

  async function handleLiveRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshNote(null);
    try {
      const res = await fetch(`/api/live?locale=${locale}`, { method: "GET", cache: "no-store" });
      if (res.status === 429) {
        setRefreshNote(t.preview.statusRateLimited);
        return;
      }
      if (!res.ok) {
        setRefreshNote(t.preview.statusFetchError);
        return;
      }
      const next = (await res.json()) as PublicOverview;
      if (next && next.bot) setOverview(next);
    } catch {
      setRefreshNote(t.preview.statusNetworkError);
    } finally {
      setRefreshing(false);
    }
  }

  const slashCmd =
    tab === "news"
      ? null
      : tab === "lfg"
        ? "/clash_lfg"
        : tab === "status"
          ? "/status"
          : tab === "rotation"
            ? "/rotation"
            : "/clash";
  const slashHint = slashCmd ?? t.preview.hintAutoPost;

  const activeArticle: PublicArticle | null = overview.news[game][0] ?? null;
  const gameInfo = GAME_META[game];
  const nextCupTitle = overview.clash[0]?.cup_title ?? t.preview.lfgDefaultCup;
  const safeArticleHref = activeArticle ? safeHttpUrl(activeArticle.url) : null;
  const safeArticleImg = activeArticle ? safeImageUrl(activeArticle.image_url) : null;
  const modalArticleHref = modalArticle ? safeHttpUrl(modalArticle.url) : null;
  const isPreviewClamped =
    activeArticle !== null &&
    (activeArticle.description.length > 180 || activeArticle.description.split("\n").length > 4);
  const hasMoreDetails =
    activeArticle !== null &&
    (isPreviewClamped ||
      activeArticle.full_description.length > activeArticle.description.length + 40);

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
            <Paper className="dc-card" sx={dcCardSx(gameInfo.borderVar)}>
              <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
                {(["deadlock", "lol", "valorant", "overwatch2", "cs2", "dota2"] as const).map((g) => (
                  <Chip
                    key={g}
                    size="small"
                    label={GAME_META[g].label}
                    onClick={() => setGame(g)}
                    variant={game === g ? "filled" : "outlined"}
                    sx={{
                      height: 24,
                      fontFamily: "var(--pp-font-mono), monospace",
                      fontSize: "0.7rem",
                      bgcolor: game === g ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.03)",
                      color: game === g ? "#f2f3f5" : "#949ba4",
                      borderColor:
                        game === g ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)",
                    }}
                  />
                ))}
              </Stack>

              <div className="dc-cover">
                <img
                  src={safeArticleImg ?? "/assets/patch-cover.svg"}
                  alt={activeArticle?.title ?? t.preview.coverAltFallback}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith("/assets/patch-cover.svg")) {
                      e.currentTarget.src = "/assets/patch-cover.svg";
                    }
                  }}
                />
              </div>

              {activeArticle ? (
                <>
                  <div>
                    <div className="dc-sub">
                      {gameInfo.badge} • {formatCategoryBadge(activeArticle.category, locale)}
                    </div>
                    <div className="dc-title">{activeArticle.title}</div>
                  </div>
                  <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
                  <div className={`dc-scroll-preview${isPreviewClamped ? " is-clamped" : ""}`}>
                    <SafeMarkdown text={activeArticle.description} maxLines={6} />
                  </div>
                  {hasMoreDetails && <div className="dc-sub">{t.preview.truncatedHint}</div>}
                  <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
                  <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                    {hasMoreDetails && (
                      <Button
                        size="small"
                        onClick={() => setModalArticle(activeArticle)}
                        sx={dcBtnSx}
                      >
                        {t.preview.readMore}
                      </Button>
                    )}
                    {safeArticleHref && (
                      <Button
                        size="small"
                        href={safeArticleHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={dcBtnSx}
                      >
                        {t.preview.openOriginal}
                      </Button>
                    )}
                  </Stack>
                </>
              ) : (
                <Typography className="dc-text">
                  {t.preview.emptyNewsPrefix} {gameInfo.label} {t.preview.emptyNewsSuffix}
                </Typography>
              )}
            </Paper>
          )}

          {tab === "lfg" && (
            <Paper
              className="dc-card"
              sx={dcCardSx(filledCount === 5 ? "#4ade80" : "var(--pp-teal)")}
            >
              <div>
                <div className="dc-sub">
                  {t.preview.lfgSubPrefix} {filledCount}/5
                </div>
                <div className="dc-title">⚔️ {nextCupTitle}</div>
                <div className="dc-text" style={{ marginTop: 4 }}>
                  {filledCount === 5 ? (
                    <strong>{t.preview.lfgFullMsg}</strong>
                  ) : (
                    <>
                      {t.preview.lfgHintBefore}
                      <strong>{t.preview.lfgHintStrong}</strong>
                      {t.preview.lfgHintAfter}
                    </>
                  )}
                </div>
              </div>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              {roles.map((r) => {
                const isMine = r.user === SELF_MARKER;
                const displayUser = isMine ? t.common.youMention : r.user;
                return (
                  <div className="dc-row-split" key={r.code}>
                    <div className="dc-text">
                      <strong>{r.label}</strong> ·{" "}
                      {displayUser ? (
                        <span className="dc-mention">{displayUser}</span>
                      ) : (
                        <em style={{ color: "#949ba4" }}>{t.common.freeSlot}</em>
                      )}
                    </div>
                    <Button
                      size="small"
                      variant="contained"
                      color={r.user ? "success" : "inherit"}
                      onClick={() => toggleRole(r.code)}
                      sx={
                        r.user
                          ? {
                              px: 1.35,
                              py: 0.4,
                              fontSize: "0.75rem",
                              minWidth: 78,
                              borderRadius: "5px",
                            }
                          : dcBtnSx
                      }
                    >
                      {r.user ? (isMine ? t.common.release : t.common.taken) : t.common.claim}
                    </Button>
                  </div>
                );
              })}
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              <Stack direction="row">
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  onClick={leaveRoster}
                  sx={{ px: 1.5, py: 0.5, fontSize: "0.76rem", borderRadius: "5px" }}
                >
                  {t.preview.lfgLeave}
                </Button>
              </Stack>
            </Paper>
          )}

          {tab === "status" && (
            <Paper
              className="dc-card"
              sx={dcCardSx(overview.status.alerts.length > 0 ? "#f05252" : "#4ade80")}
            >
              <div className="dc-row-split">
                <div>
                  <div className="dc-sub">
                    {t.preview.statusRegionPrefix} {overview.status.platform.toUpperCase()}
                  </div>
                  <div className="dc-title">
                    {overview.status.alerts.length > 0
                      ? `${t.preview.statusAlertsPrefix} ${overview.status.alerts.length}`
                      : t.preview.statusAllOk}
                  </div>
                </div>
                <Button
                  size="small"
                  href={`https://status.riotgames.com/lol?region=${encodeURIComponent(
                    overview.status.platform,
                  )}&locale=${locale === "en" ? "en_US" : "ru_RU"}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={dcBtnSx}
                >
                  {t.preview.statusRiotLink}
                </Button>
              </div>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              {overview.status.alerts.length > 0 ? (
                <Stack spacing={1} className="dc-text">
                  {overview.status.alerts.slice(0, 3).map((alert, idx) => (
                    <div key={idx}>
                      <strong>
                        {alert.severity === "maintenance" ? "🛠️" : "🔴"} {alert.title}
                      </strong>
                      {alert.description && <div>{alert.description}</div>}
                    </div>
                  ))}
                </Stack>
              ) : (
                <div className="dc-text">{t.preview.statusNoIncidents}</div>
              )}
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              <div className="dc-row-split">
                <div className="dc-sub">
                  {t.preview.statusUpdated}{" "}
                  <span className="dc-ts">
                    {formatRelativeSeconds(overview.status.updated_at_unix, locale)}
                  </span>
                  {refreshNote ? ` · ${refreshNote}` : ""}
                </div>
                <Button
                  size="small"
                  onClick={handleLiveRefresh}
                  disabled={refreshing}
                  sx={dcBtnSx}
                >
                  {refreshing ? t.preview.statusRefreshing : t.preview.statusRefresh}
                </Button>
              </div>
            </Paper>
          )}

          {tab === "rotation" && (
            <Paper className="dc-card" sx={dcCardSx("var(--pp-lol)")}>
              <div>
                <div className="dc-sub">League of Legends • Data Dragon</div>
                <div className="dc-title">{t.preview.rotationTitle}</div>
              </div>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              {overview.rotation ? (
                <>
                  <div className="dc-text">
                    <strong>
                      {t.preview.rotationMainPool} ({overview.rotation.free_champions.length}):
                    </strong>
                    <div>{overview.rotation.free_champions.join(", ")}</div>
                  </div>
                  {overview.rotation.new_player_champions.length > 0 && (
                    <>
                      <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
                      <div className="dc-text">
                        <strong>
                          {t.preview.rotationNewPlayers} (
                          {overview.rotation.new_player_champions.length}
                          {overview.rotation.max_new_player_level
                            ? `${t.preview.rotationUpToLvlPrefix}${overview.rotation.max_new_player_level}${t.preview.rotationUpToLvlSuffix}`
                            : ""}
                          ):
                        </strong>
                        <div>{overview.rotation.new_player_champions.join(", ")}</div>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="dc-text">{t.preview.rotationEmpty}</div>
              )}
            </Paper>
          )}

          {tab === "clash" && (
            <Paper className="dc-card" sx={dcCardSx("var(--pp-teal)")}>
              <div>
                <div className="dc-sub">{t.preview.clashSub}</div>
                <div className="dc-title">{t.preview.clashTitle}</div>
              </div>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              {overview.clash.length > 0 ? (
                <Stack spacing={1.2} className="dc-text">
                  {overview.clash.map((ev, i) => (
                    <div key={i}>
                      <strong>{ev.cup_title}</strong>
                      <div className="dc-sub">
                        {t.preview.clashReg} {formatDateTimeRu(ev.registration_unix, locale)} ·{" "}
                        {t.preview.clashStart} {formatDateTimeRu(ev.start_unix, locale)}
                      </div>
                    </div>
                  ))}
                </Stack>
              ) : (
                <div className="dc-text">{t.preview.clashEmpty}</div>
              )}
            </Paper>
          )}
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
