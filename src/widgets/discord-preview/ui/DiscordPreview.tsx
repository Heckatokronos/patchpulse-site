"use client";

import React, { useEffect, useState } from "react";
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
  const hasMoreDetails =
    activeArticle !== null &&
    activeArticle.full_description.length > activeArticle.description.length + 40;

  return (
    <>
      <div className="chat-window" aria-label="Живое превью карточек PatchPulse">
        <div className="chat-bar">
          <span className="chat-channel">
            # patchpulse
            <span className={`live-pill ${overview.source === "live" ? "is-live" : ""}`}>
              {overview.source === "live" ? "live" : "demo"}
            </span>
          </span>
          <div className="tab-row" role="tablist">
            {(
              [
                ["news", "Патчноут"],
                ["lfg", "/clash_lfg"],
                ["status", "/status"],
                ["rotation", "/rotation"],
                ["clash", "/clash"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`tab-btn ${tab === key ? "active" : ""}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="chat-body">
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
            <div className="dc-card" style={{ borderLeftColor: gameInfo.borderVar }}>
              <div className="game-subtabs">
                {(["deadlock", "lol", "cs2"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`game-subtab ${game === g ? "active" : ""}`}
                    onClick={() => setGame(g)}
                  >
                    {GAME_META[g].label}
                  </button>
                ))}
              </div>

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
                  <div className="dc-sep" />
                  <div className="dc-scroll-preview">
                    <SafeMarkdown text={activeArticle.description} maxLines={14} />
                  </div>
                  {hasMoreDetails && (
                    <div className="dc-sub">
                      Показана часть списка изменений - нажмите «Подробнее»
                    </div>
                  )}
                  <div className="dc-sep" />
                  <div className="dc-actions">
                    {hasMoreDetails && (
                      <button
                        type="button"
                        className="dc-btn"
                        onClick={() => setModalArticle(activeArticle)}
                      >
                        📖 Подробнее
                      </button>
                    )}
                    {safeArticleHref && (
                      <a
                        className="dc-btn"
                        href={safeArticleHref}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Открыть оригинал ↗
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <div className="dc-text">
                  Свежих публикаций по {gameInfo.label} пока нет в кэше бота - обновление подтянется
                  в ближайшем цикле опроса.
                </div>
              )}
            </div>
          )}

          {tab === "lfg" && (
            <div
              className="dc-card"
              style={{ borderLeftColor: filledCount === 5 ? "var(--pp-ok)" : "var(--pp-teal)" }}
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
              <div className="dc-sep" />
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
                    <button
                      type="button"
                      className={`dc-btn ${r.user ? "ok" : ""}`}
                      onClick={() => toggleRole(r.code)}
                    >
                      {r.user ? (isMine ? "Освободить" : "Занято") : "Занять"}
                    </button>
                  </div>
                );
              })}
              <div className="dc-sep" />
              <div className="dc-actions">
                <button type="button" className="dc-btn danger" onClick={leaveRoster}>
                  Покинуть состав
                </button>
              </div>
            </div>
          )}

          {tab === "status" && (
            <div
              className="dc-card"
              style={{
                borderLeftColor:
                  overview.status.alerts.length > 0 ? "var(--pp-err)" : "var(--pp-ok)",
              }}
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
                <a
                  className="dc-btn"
                  href={`https://status.riotgames.com/lol?region=${encodeURIComponent(
                    overview.status.platform,
                  )}&locale=ru_RU`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Статус Riot ↗
                </a>
              </div>
              <div className="dc-sep" />
              {overview.status.alerts.length > 0 ? (
                <div className="dc-text" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {overview.status.alerts.slice(0, 3).map((alert, idx) => (
                    <div key={idx}>
                      <strong>
                        {alert.severity === "maintenance" ? "🛠️" : "🔴"} {alert.title}
                      </strong>
                      {alert.description && <div>{alert.description}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dc-text">Активных инцидентов и технических работ сейчас нет.</div>
              )}
              <div className="dc-sep" />
              <div className="dc-row-split">
                <div className="dc-sub">
                  Обновлено{" "}
                  <span className="dc-ts">
                    {formatRelativeSeconds(overview.status.updated_at_unix)}
                  </span>
                  {refreshNote ? ` · ${refreshNote}` : ""}
                </div>
                <button
                  type="button"
                  className="dc-btn"
                  onClick={handleLiveRefresh}
                  disabled={refreshing}
                >
                  {refreshing ? "Обновляю…" : "🔄 Обновить"}
                </button>
              </div>
            </div>
          )}

          {tab === "rotation" && (
            <div className="dc-card" style={{ borderLeftColor: "var(--pp-lol)" }}>
              <div>
                <div className="dc-sub">League of Legends • Data Dragon</div>
                <div className="dc-title">🔄 Бесплатная ротация чемпионов</div>
              </div>
              <div className="dc-sep" />
              {overview.rotation ? (
                <>
                  <div className="dc-text">
                    <strong>Основной пул ({overview.rotation.free_champions.length}):</strong>
                    <div>{overview.rotation.free_champions.join(", ")}</div>
                  </div>
                  {overview.rotation.new_player_champions.length > 0 && (
                    <>
                      <div className="dc-sep" />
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
            </div>
          )}

          {tab === "clash" && (
            <div className="dc-card" style={{ borderLeftColor: "var(--pp-teal)" }}>
              <div>
                <div className="dc-sub">League of Legends • Турниры Clash</div>
                <div className="dc-title">🏆 Ближайшее расписание Clash</div>
              </div>
              <div className="dc-sep" />
              {overview.clash.length > 0 ? (
                <div className="dc-text" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {overview.clash.map((ev, i) => (
                    <div key={i}>
                      <strong>{ev.cup_title}</strong>
                      <div className="dc-sub">
                        Регистрация: {formatDateTimeRu(ev.registration_unix)} · Старт:{" "}
                        {formatDateTimeRu(ev.start_unix)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dc-text">
                  Сейчас в расписании Riot нет предстоящих турниров Clash. Как только появится новая
                  фаза, бот сам создаст событие и пришлёт анонс.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="chat-composer" aria-hidden="true">
          <span>Написать в #patchpulse</span>
          <span className="chat-composer-hint">{slashMeta.hint}</span>
        </div>
      </div>

      {modalArticle && (
        <Modal title={modalArticle.title} onClose={() => setModalArticle(null)}>
          <SafeMarkdown text={modalArticle.full_description} maxLines={160} />
          {safeHttpUrl(modalArticle.url) && (
            <div style={{ marginTop: 12 }}>
              <a
                className="action-btn action-outline action-sm"
                href={safeHttpUrl(modalArticle.url) ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
              >
                Открыть оригинал ↗
              </a>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
