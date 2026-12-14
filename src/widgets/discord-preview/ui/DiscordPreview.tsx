"use client";

import React, { useEffect, useState } from "react";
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
import { useLfgRoles } from "@/features/clash-lfg";
import { Modal, safeHttpUrl, safeImageUrl } from "@/shared";

type PreviewTab = "news" | "lfg" | "status" | "rotation" | "clash";

const SLASH_META: Record<PreviewTab, { cmd: string | null; hint: string }> = {
  news: { cmd: null, hint: "автопубликация" },
  lfg: { cmd: "/clash_lfg", hint: "/clash_lfg" },
  status: { cmd: "/status", hint: "/status" },
  rotation: { cmd: "/rotation", hint: "/rotation" },
  clash: { cmd: "/clash", hint: "/clash" },
};

const dcCardSx = (accentBorder: string) => ({
  bgcolor: "var(--pp-chat-card)",
  border: "1px solid rgba(255, 255, 255, 0.06)",
  borderLeft: `3px solid ${accentBorder}`,
  borderRadius: "8px",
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
  const [overview, setOverview] = useState<PublicOverview>(initialOverview);
  const [tab, setTab] = useState<PreviewTab>("news");
  const [game, setGame] = useState<GameKey>(() => {
    if (initialOverview.news.deadlock.length > 0) return "deadlock";
    if (initialOverview.news.lol.length > 0) return "lol";
    return "cs2";
  });
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);
  const [modalArticle, setModalArticle] = useState<PublicArticle | null>(null);

  const { roles, filledCount, toggleRole, leaveRoster } = useLfgRoles();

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
      const res = await fetch("/api/live", { method: "GET", cache: "no-store" });
      if (res.status === 429) {
        setRefreshNote("Слишком частые запросы - попробуйте через минуту");
        return;
      }
      if (!res.ok) {
        setRefreshNote("Не удалось обновить данные");
        return;
      }
      const next = (await res.json()) as PublicOverview;
      if (next && next.bot) setOverview(next);
    } catch {
      setRefreshNote("Нет связи с сервером");
    } finally {
      setRefreshing(false);
    }
  }

  const slashMeta = SLASH_META[tab];
  const activeArticle: PublicArticle | null = overview.news[game][0] ?? null;
  const gameInfo = GAME_META[game];
  const nextCupTitle = overview.clash[0]?.cup_title ?? "Clash: Bandle City Cup (День 1)";
  const safeArticleHref = activeArticle ? safeHttpUrl(activeArticle.url) : null;
  const safeArticleImg = activeArticle ? safeImageUrl(activeArticle.image_url) : null;
  const modalArticleHref = modalArticle ? safeHttpUrl(modalArticle.url) : null;
  const hasMoreDetails =
    activeArticle !== null &&
    activeArticle.full_description.length > activeArticle.description.length + 40;

  return (
    <>
      <Paper
        aria-label="Живое превью карточек PatchPulse"
        className="chat-window"
        sx={{
          bgcolor: "var(--pp-chat-bg)",
          border: "1px solid var(--pp-line-hi)",
          borderRadius: "12px",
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
                color: overview.source === "live" ? "var(--pp-ok)" : "#8c95a8",
                "& .MuiChip-label": { px: 0.75 },
              }}
            />
          </span>

          <Tabs
            value={tab}
            onChange={(_, next) => setTab(next as PreviewTab)}
            variant="scrollable"
            scrollButtons={false}
            aria-label="Вкладки предпросмотра команд"
            sx={{ "& .MuiTabs-flexContainer": { gap: 0.5 } }}
          >
            <Tab value="news" label="Патчноут" />
            <Tab value="lfg" label="/clash_lfg" />
            <Tab value="status" label="/status" />
            <Tab value="rotation" label="/rotation" />
            <Tab value="clash" label="/clash" />
          </Tabs>
        </Box>

        <Box className="chat-body">
          {slashMeta.cmd && (
            <div className="slash-ctx">
              <span>↳ Игрок использует</span>
              <span className="slash-pill">{slashMeta.cmd}</span>
            </div>
          )}

          <div className="msg-head">
            <div className="msg-avatar">
              <img src="/assets/logo.svg" alt="PatchPulse" />
            </div>
            <span className="msg-author">Patch Pulse</span>
            <span className="bot-badge">БОТ</span>
            <span className="msg-time">
              {overview.source === "live"
                ? `Данные бота · ${formatRelativeSeconds(overview.fetched_at_unix)}`
                : "Демо-режим"}
            </span>
          </div>

          {tab === "news" && (
            <Paper className="dc-card" sx={dcCardSx(gameInfo.borderVar)}>
              <Stack direction="row" spacing={0.75}>
                {(["deadlock", "lol", "cs2"] as const).map((g) => (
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
                  alt={activeArticle?.title ?? "Обложка обновления"}
                />
              </div>

              {activeArticle ? (
                <>
                  <div>
                    <div className="dc-sub">
                      {gameInfo.badge} • {formatCategoryBadge(activeArticle.category)}
                    </div>
                    <div className="dc-title">{activeArticle.title}</div>
                  </div>
                  <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
                  <div className="dc-scroll-preview">
                    <SafeMarkdown text={activeArticle.description} maxLines={14} />
                  </div>
                  {hasMoreDetails && (
                    <div className="dc-sub">
                      Показана часть списка изменений - нажмите «Подробнее»
                    </div>
                  )}
                  <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
                  <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                    {hasMoreDetails && (
                      <Button
                        size="small"
                        onClick={() => setModalArticle(activeArticle)}
                        sx={dcBtnSx}
                      >
                        📖 Подробнее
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
                        Открыть оригинал ↗
                      </Button>
                    )}
                  </Stack>
                </>
              ) : (
                <Typography className="dc-text">
                  Свежих публикаций по {gameInfo.label} пока нет в кэше бота - обновление подтянется
                  в ближайшем цикле опроса.
                </Typography>
              )}
            </Paper>
          )}

          {tab === "lfg" && (
            <Paper
              className="dc-card"
              sx={dcCardSx(filledCount === 5 ? "var(--pp-ok)" : "var(--pp-teal)")}
            >
              <div>
                <div className="dc-sub">PatchPulse LFG • Собрано {filledCount}/5</div>
                <div className="dc-title">⚔️ {nextCupTitle}</div>
                <div className="dc-text" style={{ marginTop: 4 }}>
                  {filledCount === 5 ? (
                    <strong>✅ Состав укомплектован (5/5)! Удачи в сетке!</strong>
                  ) : (
                    <>
                      Нажмите <strong>Занять</strong> справа от роли, чтобы примерить карточку
                      (локальная песочница).
                    </>
                  )}
                </div>
              </div>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              {roles.map((r) => {
                const isMine = r.user === "@Ты";
                return (
                  <div className="dc-row-split" key={r.code}>
                    <div className="dc-text">
                      <strong>{r.label}</strong> ·{" "}
                      {r.user ? (
                        <span className="dc-mention">{r.user}</span>
                      ) : (
                        <em style={{ color: "#949ba4" }}>свободно</em>
                      )}
                    </div>
                    <Button
                      size="small"
                      variant="contained"
                      color={r.user ? "success" : "inherit"}
                      onClick={() => toggleRole(r.code)}
                      sx={
                        r.user
                          ? { px: 1.35, py: 0.4, fontSize: "0.75rem", minWidth: 78, borderRadius: "5px" }
                          : dcBtnSx
                      }
                    >
                      {r.user ? (isMine ? "Освободить" : "Занято") : "Занять"}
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
                  sx={{ px: 1.5, py: 0.5, fontSize: "0.76rem" }}
                >
                  Покинуть состав
                </Button>
              </Stack>
            </Paper>
          )}

          {tab === "status" && (
            <Paper
              className="dc-card"
              sx={dcCardSx(overview.status.alerts.length > 0 ? "var(--pp-err)" : "var(--pp-ok)")}
            >
              <div className="dc-row-split">
                <div>
                  <div className="dc-sub">
                    League of Legends • Регион {overview.status.platform.toUpperCase()}
                  </div>
                  <div className="dc-title">
                    {overview.status.alerts.length > 0
                      ? `🔴 Активных уведомлений: ${overview.status.alerts.length}`
                      : "✅ Серверы работают штатно"}
                  </div>
                </div>
                <Button
                  size="small"
                  href={`https://status.riotgames.com/lol?region=${encodeURIComponent(
                    overview.status.platform,
                  )}&locale=ru_RU`}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={dcBtnSx}
                >
                  Статус Riot ↗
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
                <div className="dc-text">Активных инцидентов и технических работ сейчас нет.</div>
              )}
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              <div className="dc-row-split">
                <div className="dc-sub">
                  Обновлено{" "}
                  <span className="dc-ts">
                    {formatRelativeSeconds(overview.status.updated_at_unix)}
                  </span>
                  {refreshNote ? ` · ${refreshNote}` : ""}
                </div>
                <Button
                  size="small"
                  onClick={handleLiveRefresh}
                  disabled={refreshing}
                  sx={dcBtnSx}
                >
                  {refreshing ? "Обновляю…" : "🔄 Обновить"}
                </Button>
              </div>
            </Paper>
          )}

          {tab === "rotation" && (
            <Paper className="dc-card" sx={dcCardSx("var(--pp-lol)")}>
              <div>
                <div className="dc-sub">League of Legends • Data Dragon</div>
                <div className="dc-title">🔄 Бесплатная ротация чемпионов</div>
              </div>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              {overview.rotation ? (
                <>
                  <div className="dc-text">
                    <strong>Основной пул ({overview.rotation.free_champions.length}):</strong>
                    <div>{overview.rotation.free_champions.join(", ")}</div>
                  </div>
                  {overview.rotation.new_player_champions.length > 0 && (
                    <>
                      <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
                      <div className="dc-text">
                        <strong>
                          Для новичков ({overview.rotation.new_player_champions.length}
                          {overview.rotation.max_new_player_level
                            ? `, до ${overview.rotation.max_new_player_level} ур.`
                            : ""}
                          ):
                        </strong>
                        <div>{overview.rotation.new_player_champions.join(", ")}</div>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="dc-text">
                  Ротация ещё не загружена в кэш - появится после первого цикла опроса Riot API.
                </div>
              )}
            </Paper>
          )}

          {tab === "clash" && (
            <Paper className="dc-card" sx={dcCardSx("var(--pp-teal)")}>
              <div>
                <div className="dc-sub">League of Legends • Турниры Clash</div>
                <div className="dc-title">🏆 Ближайшее расписание Clash</div>
              </div>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />
              {overview.clash.length > 0 ? (
                <Stack spacing={1.2} className="dc-text">
                  {overview.clash.map((ev, i) => (
                    <div key={i}>
                      <strong>{ev.cup_title}</strong>
                      <div className="dc-sub">
                        Регистрация: {formatDateTimeRu(ev.registration_unix)} · Старт:{" "}
                        {formatDateTimeRu(ev.start_unix)}
                      </div>
                    </div>
                  ))}
                </Stack>
              ) : (
                <div className="dc-text">
                  Сейчас в расписании Riot нет предстоящих турниров Clash. Как только появится новая
                  фаза, бот сам создаст событие и пришлёт анонс.
                </div>
              )}
            </Paper>
          )}
        </Box>

        <div className="chat-composer" aria-hidden="true">
          <span>Написать в #patchpulse</span>
          <span className="chat-composer-hint">{slashMeta.hint}</span>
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
                Открыть оригинал ↗
              </Button>
            </Box>
          )}
        </Modal>
      )}
    </>
  );
}
