"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import {
  formatDateTimeRu,
  formatUptime,
  type PublicArticle,
  type PublicOverview,
} from "@/entities/bot";
import { SafeMarkdown } from "@/entities/news";
import { SELF_MARKER, useLfgRoles } from "@/features/clash-lfg";
import { VOICE_OPTIONS, type VoiceKey } from "@/features/tts-playground";
import { DISCORD_INVITE_URL, safeHttpUrl, safeImageUrl } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import styles from "./HeroPoster.module.css";

interface HeroPosterPageProps {
  initialOverview: PublicOverview;
}

interface CollageCard {
  id: string;
  tag: string;
  tiltClass: string;
  article: PublicArticle;
}

export function HeroPosterPage({ initialOverview }: HeroPosterPageProps) {
  const { locale, setLocale } = useLocale();
  const [overview, setOverview] = useState<PublicOverview>(initialOverview);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalArticle, setModalArticle] = useState<PublicArticle | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "err">("idle");

  // Interactive Clash LFG state (reused FSD feature)
  const { roles, filledCount, toggleRole, leaveRoster } = useLfgRoles();

  // Real live TTS audio player wired to /api/tts-sample
  const [voice, setVoice] = useState<VoiceKey>(locale === "en" ? "en-female" : "ru-male");
  const [playState, setPlayState] = useState<"idle" | "loading" | "playing">("idle");
  const [playingKey, setPlayingKey] = useState<VoiceKey | null>(null);
  const [playError, setPlayError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const initialLocaleRef = useRef(locale);
  useEffect(() => {
    if (locale === initialLocaleRef.current) return;
    initialLocaleRef.current = locale;
    let cancelled = false;
    fetch(`/api/live?locale=${locale}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: PublicOverview | null) => {
        if (!cancelled && json && json.news) {
          setOverview(json);
        }
      })
      .catch(() => {
        // Keep current snapshot on network failure
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isRu = locale === "ru";

  const copy = useMemo(
    () =>
      isRu
        ? {
            backMain: "← ОСНОВНОЙ САЙТ",
            menuLabel: "ОТКРЫТЬ МЕНЮ",
            closeLabel: "ЗАКРЫТЬ",
            heroKicker: "DISCORD-БОТ · СПЕЦИЗДАНИЕ",
            heroLine1: "ОБНОВЛЕНИЯ ИГР",
            heroLine2: "КОМАНДЫ И ГОЛОС",
            heroLead:
              "АВТОПУБЛИКАЦИЯ ПАТЧНОУТОВ LEAGUE OF LEGENDS, DEADLOCK, CS2 И DOTA 2, СБОР ПЯТЁРКИ НА CLASH В ОДИН КЛИК И МОМЕНТАЛЬНАЯ ОЗВУЧКА СООБЩЕНИЙ В ВОЙСЕ.",
            manifestoKicker: "ЖИВОЙ ПУЛЬС БОТА",
            manifestoLine1: "БЕЗ СПАМА.",
            manifestoLine2: "ТОЛЬКО ДЕЛО.",
            manifestoBody:
              "НИКАКИХ ВЕБ-ПАНЕЛЕЙ, РЕГИСТРАЦИЙ И ЛИШНЕГО ШУМА В ЧАТЕ. ОДНА КОМАНДА /SETUP ПОДКЛЮЧАЕТ ОФИЦИАЛЬНЫЕ ЛЕНТЫ RIOT И STEAM, СОЗДАЁТ СОБЫТИЯ CLASH И ЗАПУСКАЕТ ПРИВАТНУЮ ОЗВУЧКУ БЕЗ СОХРАНЕНИЯ ИСТОРИИ.",
            statusOnline: "ОНЛАЙН",
            statusDemo: "ДЕМО-РЕЖИМ",
            uptimeLabel: "АПТАЙМ",
            serversLabel: "СЕРВЕРОВ",
            feedsOk: "RIOT & STEAM: OK",
            feedsIssue: "RIOT & STEAM: СБОЙ",
            voiceHeading: "СИЛА ГОЛОСА",
            voiceSub: "НАЖМИ PLAY И ПОСЛУШАЙ РЕАЛЬНЫЙ СИНТЕЗ РЕЧИ БОТА",
            voicePlaying: "ОСТАНОВИТЬ",
            voiceLoading: "ЗАГРУЗКА...",
            voicePlay: "СЛУШАТЬ",
            voiceUnavailable: "ДЕМО-ЗВУК ВРЕМЕННО НЕДОСТУПЕН",
            latestTitle: "СВЕЖЕЕ",
            latestLinks: [
              { href: "#case-lol", label: "LEAGUE OF LEGENDS" },
              { href: "#case-deadlock", label: "DEADLOCK" },
              { href: "#case-cs2", label: "COUNTER-STRIKE 2" },
              { href: "#case-dota2", label: "DOTA 2" },
              { href: "#case-clash", label: "CLASH LFG" },
              { href: "#news-collage", label: "КОЛЛАЖ НОВОСТЕЙ" },
            ],
            lolSub: "ОФИЦИАЛЬНЫЕ ПАТЧИ, СТАТУС СЕРВЕРОВ И БЕСПЛАТНАЯ РОТАЦИЯ ЧЕМПИОНОВ",
            lolStatusOk: "СЕРВЕРЫ RIOT РАБОТАЮТ ШТАТНО",
            lolStatusAlerts: "АКТИВНЫХ УВЕДОМЛЕНИЙ RIOT:",
            lolRotationLabel: "БЕСПЛАТНАЯ РОТАЦИЯ:",
            deadlockSub: "ГРУППИРОВКА ПРАВОК ПО ГЕРОЯМ И ОПЕРАТИВНЫЕ АНОНСЫ VALVE",
            cs2Sub: "ОБНОВЛЕНИЯ КАРТ, БАЛАНСА И ФИКСЫ COUNTER-STRIKE 2 ИЗ STEAM",
            dota2Sub: "ИГРОВЫЕ ПАТЧИ, БАЛАНС ГЕРОЕВ И НОВОСТИ DOTA 2 ИЗ STEAM",
            clashSub: "ИНТЕРАКТИВНЫЙ СБОР ПЯТЁРКИ ПО РОЛЯМ ПРЯМО ЗДЕСЬ",
            clashDefaultCup: "CLASH: BANDLE CITY CUP (ДЕНЬ 1)",
            clashReg: "РЕГИСТРАЦИЯ",
            clashStart: "СТАРТ",
            clashFilled: "СОБРАНО",
            clashFree: "СВОБОДНО",
            clashClaim: "ЗАНЯТЬ",
            clashRelease: "СНЯТЬСЯ",
            clashTaken: "ЗАНЯТО",
            clashLeave: "ПОКИНУТЬ СОСТАВ",
            clashYou: "@ТЫ",
            readFull: "ЧИТАТЬ ПОЛНОСТЬЮ",
            openSource: "ОТКРЫТЬ ОРИГИНАЛ ↗",
            noArticleYet: "ОБНОВЛЕНИЯ ПОДТЯНУТСЯ В БЛИЖАЙШЕМ ЦИКЛЕ ОПРОСА БОТА.",
            newsCollageTitle: "ЛЕНТА",
            newsReadMore: "ЧИТАТЬ ↗",
            ctaAdd: "ДОБАВИТЬ В DISCORD",
            ctaCopy: "СКОПИРОВАТЬ ССЫЛКУ",
            ctaCopied: "СКОПИРОВАНО ✓",
            ctaCopyErr: "ОШИБКА КОПИРОВАНИЯ",
            footerTiles: [
              { cmd: "/SETUP", note: "КАНАЛЫ И ЯЗЫК ЗА МИНУТУ" },
              { cmd: "/CLASH_LFG", note: "СБОР ПЯТЁРКИ ПО РОЛЯМ" },
              { cmd: "/STATUS", note: "СБОИ СЕРВЕРОВ RIOT" },
              { cmd: "/ROTATION", note: "БЕСПЛАТНЫЕ ЧЕМПИОНЫ" },
              { cmd: "/LANGUAGE", note: "RU ИЛИ EN ДЛЯ СЕРВЕРА" },
            ],
            footerLinks: {
              standard: "ОБЫЧНАЯ ВЕРСИЯ САЙТА",
              add: "ДОБАВИТЬ БОТА",
              voice: "ОЗВУЧКА",
              cases: "ИГРЫ",
              news: "НОВОСТИ",
            },
            legalNote:
              "АЛЬТЕРНАТИВНОЕ ПОСТЕР-ИЗДАНИЕ PATCHPULSE. НЕ АФФИЛИРОВАН С RIOT GAMES ИЛИ VALVE.",
          }
        : {
            backMain: "← STANDARD SITE",
            menuLabel: "OPEN MENU",
            closeLabel: "CLOSE",
            heroKicker: "DISCORD BOT · STAGE EDITION",
            heroLine1: "GAME UPDATES",
            heroLine2: "SQUADS & VOICE",
            heroLead:
              "AUTO-POSTED PATCH CARDS FOR LEAGUE OF LEGENDS, DEADLOCK, CS2, AND DOTA 2, ONE-CLICK 5-PLAYER CLASH SIGNUPS, AND INSTANT VOICE TTS STRAIGHT FROM DMS.",
            manifestoKicker: "LIVE BOT TELEMETRY",
            manifestoLine1: "ZERO SPAM.",
            manifestoLine2: "PURE SIGNAL.",
            manifestoBody:
              "NO WEB DASHBOARDS, NO ACCOUNTS, NO CHANNEL NOISE. ONE /SETUP COMMAND CONNECTS OFFICIAL RIOT AND STEAM FEEDS, SCHEDULES CLASH EVENTS, AND STREAMS PRIVATE VOICE TTS WITHOUT STORING HISTORY.",
            statusOnline: "ONLINE",
            statusDemo: "DEMO MODE",
            uptimeLabel: "UPTIME",
            serversLabel: "SERVERS",
            feedsOk: "RIOT & STEAM: OK",
            feedsIssue: "RIOT & STEAM: ISSUE",
            voiceHeading: "THE POWER OF VOICE",
            voiceSub: "HIT PLAY TO AUDITION REAL NEURAL VOICES FROM THE BOT",
            voicePlaying: "STOP",
            voiceLoading: "LOADING...",
            voicePlay: "LISTEN",
            voiceUnavailable: "VOICE SAMPLE TEMPORARILY UNAVAILABLE",
            latestTitle: "LATEST",
            latestLinks: [
              { href: "#case-lol", label: "LEAGUE OF LEGENDS" },
              { href: "#case-deadlock", label: "DEADLOCK" },
              { href: "#case-cs2", label: "COUNTER-STRIKE 2" },
              { href: "#case-dota2", label: "DOTA 2" },
              { href: "#case-clash", label: "CLASH LFG" },
              { href: "#news-collage", label: "NEWS COLLAGE" },
            ],
            lolSub: "OFFICIAL PATCHES, LIVE SERVER STATUS & WEEKLY FREE CHAMPIONS",
            lolStatusOk: "ALL RIOT SERVERS OPERATIONAL",
            lolStatusAlerts: "ACTIVE RIOT NOTICES:",
            lolRotationLabel: "FREE ROTATION:",
            deadlockSub: "HERO-GROUPED CHANGELOGS & OFFICIAL VALVE ANNOUNCEMENTS",
            cs2Sub: "MAP FIXES, BALANCE NOTES & STEAM RELEASE FEEDS FOR CS2",
            dota2Sub: "GAMEPLAY PATCHES, HERO BALANCE & OFFICIAL DOTA 2 UPDATES",
            clashSub: "INTERACTIVE 5-ROLE TOURNAMENT ROSTER SANDBOX RIGHT HERE",
            clashDefaultCup: "CLASH: BANDLE CITY CUP (DAY 1)",
            clashReg: "LOCK-IN",
            clashStart: "START",
            clashFilled: "FILLED",
            clashFree: "OPEN",
            clashClaim: "CLAIM",
            clashRelease: "LEAVE SLOT",
            clashTaken: "TAKEN",
            clashLeave: "LEAVE ROSTER",
            clashYou: "@YOU",
            readFull: "READ FULL POST",
            openSource: "OPEN SOURCE ↗",
            noArticleYet: "FRESH POSTS WILL POPULATE AFTER THE NEXT BOT POLL CYCLE.",
            newsCollageTitle: "NEWS",
            newsReadMore: "READ MORE ↗",
            ctaAdd: "ADD TO DISCORD",
            ctaCopy: "COPY INVITE",
            ctaCopied: "COPIED ✓",
            ctaCopyErr: "COPY FAILED",
            footerTiles: [
              { cmd: "/SETUP", note: "BIND CHANNELS IN 60 SECONDS" },
              { cmd: "/CLASH_LFG", note: "ONE-CLICK 5-ROLE SIGNUP" },
              { cmd: "/STATUS", note: "LIVE RIOT SERVER ALERTS" },
              { cmd: "/ROTATION", note: "WEEKLY FREE CHAMPIONS" },
              { cmd: "/LANGUAGE", note: "PER-SERVER EN / RU LOCALE" },
            ],
            footerLinks: {
              standard: "STANDARD SITE",
              add: "ADD TO DISCORD",
              voice: "VOICE TTS",
              cases: "GAMES",
              news: "NEWS",
            },
            legalNote:
              "PATCHPULSE POSTER STAGE EDITION. NOT AFFILIATED WITH RIOT GAMES OR VALVE.",
          },
    [isRu],
  );

  const selectedOption = VOICE_OPTIONS.find((o) => o.key === voice) ?? VOICE_OPTIONS[0];

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayState("idle");
    setPlayingKey(null);
  }

  async function togglePlayVoice(targetKey: VoiceKey) {
    if (playState !== "idle" && playingKey === targetKey) {
      stopAudio();
      return;
    }
    if (playState !== "idle") {
      stopAudio();
    }
    setPlayError(null);
    setPlayingKey(targetKey);
    setPlayState("loading");

    try {
      const audio = new Audio(`/api/tts-sample?voice=${targetKey}`);
      audioRef.current = audio;

      audio.addEventListener("ended", () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayState("idle");
          setPlayingKey(null);
        }
      });

      audio.addEventListener("error", () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayState("idle");
          setPlayingKey(null);
          setPlayError(copy.voiceUnavailable);
        }
      });

      await audio.play();
      if (audioRef.current === audio) {
        setPlayState("playing");
      }
    } catch {
      stopAudio();
      setPlayError(copy.voiceUnavailable);
    }
  }

  function handleSelectVoice(next: VoiceKey) {
    if (playState !== "idle") stopAudio();
    setPlayError(null);
    setVoice(next);
  }

  async function handleCopyInvite() {
    try {
      await navigator.clipboard.writeText(DISCORD_INVITE_URL);
      setCopyState("ok");
      window.setTimeout(() => setCopyState("idle"), 2200);
    } catch {
      setCopyState("err");
      window.setTimeout(() => setCopyState("idle"), 2200);
    }
  }

  const lolArticle = overview.news.lol[0] ?? null;
  const deadlockArticle = overview.news.deadlock[0] ?? null;
  const cs2Article = overview.news.cs2[0] ?? null;
  const dota2Article = overview.news.dota2[0] ?? null;
  const nextClash = overview.clash[0] ?? null;

  const lolCover = lolArticle ? safeImageUrl(lolArticle.image_url) : null;
  const deadlockCover = deadlockArticle ? safeImageUrl(deadlockArticle.image_url) : null;
  const cs2Cover = cs2Article ? safeImageUrl(cs2Article.image_url) : null;
  const dota2Cover = dota2Article ? safeImageUrl(dota2Article.image_url) : null;

  const lolHref = lolArticle ? safeHttpUrl(lolArticle.url) : null;
  const deadlockHref = deadlockArticle ? safeHttpUrl(deadlockArticle.url) : null;
  const cs2Href = cs2Article ? safeHttpUrl(cs2Article.url) : null;
  const dota2Href = dota2Article ? safeHttpUrl(dota2Article.url) : null;

  const collageCards = useMemo<CollageCard[]>(() => {
    const list: CollageCard[] = [];
    if (lolArticle) {
      list.push({
        id: "lol",
        tag: "LEAGUE OF LEGENDS",
        tiltClass: styles.tiltLeft ?? "",
        article: lolArticle,
      });
    }
    if (deadlockArticle) {
      list.push({
        id: "deadlock",
        tag: "DEADLOCK",
        tiltClass: styles.tiltRight ?? "",
        article: deadlockArticle,
      });
    }
    if (cs2Article) {
      list.push({
        id: "cs2",
        tag: "COUNTER-STRIKE 2",
        tiltClass: styles.tiltSlight ?? "",
        article: cs2Article,
      });
    }
    return list;
  }, [lolArticle, deadlockArticle, cs2Article]);

  const feedsHealthy =
    overview.bot.riot_key_ok &&
    (!overview.bot.deadlock_checked ||
      overview.bot.deadlock_rss_ok ||
      overview.bot.deadlock_steam_ok);

  const rotationPreview = overview.rotation
    ? overview.rotation.free_champions.slice(0, 12).join(" · ")
    : "";

  const modalSourceHref = modalArticle ? safeHttpUrl(modalArticle.url) : null;
  const modalCoverHref = modalArticle ? safeImageUrl(modalArticle.image_url) : null;

  const isPlayingCurrent = playState === "playing" && playingKey === voice;
  const isLoadingCurrent = playState === "loading" && playingKey === voice;

  return (
    <div id="top" className={styles.stage}>
      {/* 1. OVERLAY HEADER BAR */}
      <header className={styles.header}>
        <a href="#top" className={styles.brand}>
          <span className={styles.brandSquare}>PATCH</span>
          <span className={styles.brandWord}>PULSE</span>
        </a>

        <div className={styles.headerRight}>
          <button
            type="button"
            className={styles.headerPill}
            onClick={() => setLocale(isRu ? "en" : "ru")}
            aria-label={isRu ? "Switch to English" : "Переключить на русский"}
          >
            {isRu ? "EN" : "RU"}
          </button>

          <Link href="/" className={styles.headerLink}>
            {copy.backMain}
          </Link>

          <button
            type="button"
            className={styles.hamburger}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? copy.closeLabel : copy.menuLabel}
            aria-expanded={menuOpen}
          >
            <span className={styles.hamburgerLine} />
            <span className={styles.hamburgerLine} />
          </button>
        </div>
      </header>

      {/* FULL-SCREEN OVERLAY MENU */}
      {menuOpen && (
        <div className={styles.drawer} role="dialog" aria-modal="true" aria-label={copy.menuLabel}>
          <div className={styles.drawerTop}>
            <span className={styles.brandWord}>PATCHPULSE</span>
            <button
              type="button"
              className={styles.drawerClose}
              onClick={() => setMenuOpen(false)}
            >
              {copy.closeLabel} ✕
            </button>
          </div>
          <nav className={styles.drawerNav}>
            {copy.latestLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={styles.drawerLink}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#play-voice"
              className={styles.drawerLink}
              onClick={() => setMenuOpen(false)}
            >
              {copy.voiceHeading}
            </a>
            <Link href="/" className={styles.drawerSubLink} onClick={() => setMenuOpen(false)}>
              {copy.backMain}
            </Link>
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.drawerCta}
              onClick={() => setMenuOpen(false)}
            >
              {copy.ctaAdd} ↗
            </a>
          </nav>
        </div>
      )}

      {/* 2. GLOWING DISPLAY HERO (SOOT BLACK #121212) */}
      <section className={styles.heroSection}>
        <div className={styles.gutter}>
          <div className={styles.heroKickerRow}>
            <span className={styles.heroKicker}>{copy.heroKicker}</span>
            <svg
              className={styles.markerCircle}
              viewBox="0 0 260 66"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M18 46 C10 18, 92 6, 178 10 C238 13, 254 34, 240 48 C222 64, 72 62, 22 48"
                stroke="#f4f3e3"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h1 className={styles.heroHeadline}>
            <span className={styles.heroCreamLine}>{copy.heroLine1}</span>
            <span className={styles.glowWordWrap}>
              <span className={styles.glowWordBlur} aria-hidden="true">
                PATCHPULSE
              </span>
              <span className={styles.glowWordFront}>PATCHPULSE</span>
            </span>
            <span className={styles.heroCreamLine}>{copy.heroLine2}</span>
          </h1>

          <svg
            className={styles.markerUnderline}
            viewBox="0 0 420 26"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 16 C86 6, 168 22, 252 12 C320 4, 374 18, 414 10"
              stroke="#f51c20"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>

          <p className={styles.heroLead}>{copy.heroLead}</p>
        </div>
      </section>

      {/* 3. DEEP TEAL (#102423) MANIFESTO SHEET */}
      <section className={`${styles.sheet} ${styles.sheetTeal}`}>
        <div className={styles.gutter}>
          <div className={styles.telemetryStrip}>
            <span>
              ● {overview.source === "live" ? copy.statusOnline : copy.statusDemo}
            </span>
            <span>
              {copy.uptimeLabel}: {formatUptime(overview.bot.uptime_secs, locale).toUpperCase()}
            </span>
            {overview.source === "live" && (
              <span>
                {copy.serversLabel}: {overview.bot.guilds_count}
              </span>
            )}
            <span>{feedsHealthy ? copy.feedsOk : copy.feedsIssue}</span>
          </div>

          <div className={styles.manifestoDisplay}>
            <span className={styles.glowWordWrap}>
              <span className={styles.glowWordBlur} aria-hidden="true">
                {copy.manifestoLine1}
              </span>
              <span className={styles.glowWordFront}>{copy.manifestoLine1}</span>
            </span>
            <span className={styles.manifestoCream}>{copy.manifestoLine2}</span>
          </div>

          <p className={styles.readingCenter}>{copy.manifestoBody}</p>
        </div>
      </section>

      {/* 4. EMBER CHARCOAL (#292524) PLAY SHOWREEL SHEET (REAL TTS PLAYER) */}
      <section id="play-voice" className={`${styles.sheet} ${styles.sheetEmber}`}>
        <div className={styles.gutter}>
          <div className={styles.playSpaced} aria-hidden="true">
            <span>P</span>
            <span>L</span>
            <span>A</span>
            <span>Y</span>
          </div>

          <div className={styles.playLockup}>
            <div className={styles.playTitleCol}>
              <h2 className={styles.playRedTitle}>{copy.voiceHeading}</h2>
              <p className={styles.playSub}>{copy.voiceSub}</p>
            </div>

            <button
              type="button"
              className={`${styles.playCircleBtn} ${
                isPlayingCurrent ? styles.playCircleActive : ""
              }`}
              onClick={() => togglePlayVoice(voice)}
              disabled={isLoadingCurrent}
              aria-label={isPlayingCurrent ? copy.voicePlaying : copy.voicePlay}
            >
              <span className={styles.playCircleGlyph}>
                {isLoadingCurrent ? "…" : isPlayingCurrent ? "■" : "▶"}
              </span>
              <span className={styles.playCircleLabel}>
                {isLoadingCurrent
                  ? copy.voiceLoading
                  : isPlayingCurrent
                    ? copy.voicePlaying
                    : copy.voicePlay}
              </span>
            </button>
          </div>

          <div className={styles.voiceGrid}>
            {VOICE_OPTIONS.map((opt) => {
              const active = voice === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleSelectVoice(opt.key)}
                  className={`${styles.voiceCard} ${active ? styles.voiceCardActive : ""}`}
                >
                  <span className={styles.voiceCardName}>
                    {isRu ? opt.titleRu : opt.titleEn}
                  </span>
                  <span className={styles.voiceCardSub}>
                    {isRu ? opt.subRu : opt.subEn}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedOption && (
            <div className={styles.voiceSampleRow}>
              <p className={styles.voiceQuote}>«{selectedOption.sampleText}»</p>
              <span className={styles.voiceEdgeId}>{selectedOption.edgeId}</span>
            </div>
          )}

          {playError && <p className={styles.voiceError}>{playError}</p>}
        </div>
      </section>

      {/* 5. HERO RED (#f51c20) LATEST BAND */}
      <section className={`${styles.sheet} ${styles.sheetRed}`}>
        <div className={styles.gutter}>
          <h2 className={styles.latestGiant}>{copy.latestTitle}</h2>
          <nav className={styles.latestList} aria-label={copy.latestTitle}>
            {copy.latestLinks.map((item) => (
              <a key={item.href} href={item.href} className={styles.latestItem}>
                <span>{item.label}</span>
                <span className={styles.latestArrow} aria-hidden="true">
                  ↘
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* 6A. CASE STUDY 01 / 04 — LEAGUE OF LEGENDS */}
      <section id="case-lol" className={`${styles.sheet} ${styles.sheetBlack}`}>
        <div className={styles.gutter}>
          <h2 className={styles.caseTitle}>LEAGUE OF LEGENDS</h2>
          <p className={styles.caseReading}>{copy.lolSub}</p>

          <div className={styles.caseMetaRow}>
            <span>
              {overview.status.alerts.length === 0
                ? copy.lolStatusOk
                : `${copy.lolStatusAlerts} ${overview.status.alerts.length}`}
            </span>
            <span>REGION · {overview.status.platform.toUpperCase()}</span>
          </div>

          {lolArticle ? (
            <div className={styles.caseBody}>
              <h3 className={styles.caseArticleHeadline}>{lolArticle.title}</h3>
              <p className={styles.caseArticleExcerpt}>{lolArticle.description}</p>
              <div className={styles.caseActions}>
                <button
                  type="button"
                  className={styles.caseActionBtn}
                  onClick={() => setModalArticle(lolArticle)}
                >
                  {copy.readFull}
                </button>
                {lolHref && (
                  <a
                    href={lolHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.caseActionLink}
                  >
                    {copy.openSource}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className={styles.caseArticleExcerpt}>{copy.noArticleYet}</p>
          )}

          {rotationPreview && (
            <p className={styles.rotationLine}>
              <strong>{copy.lolRotationLabel}</strong> {rotationPreview}
            </p>
          )}

          {lolCover && (
            <div className={styles.sharpMedia}>
              <img
                src={lolCover}
                alt={lolArticle?.title ?? "League of Legends"}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          <div className={styles.caseDivider} />
          <div className={styles.caseCounterRow}>
            <span>01 / 05</span>
            <span>RIOT GAMES FEED</span>
          </div>
        </div>
      </section>

      {/* 6B. CASE STUDY 02 / 04 — DEADLOCK */}
      <section id="case-deadlock" className={`${styles.sheet} ${styles.sheetBlack}`}>
        <div className={styles.gutter}>
          <h2 className={styles.caseTitle}>DEADLOCK</h2>
          <p className={styles.caseReading}>{copy.deadlockSub}</p>

          {deadlockArticle ? (
            <div className={styles.caseBody}>
              <h3 className={styles.caseArticleHeadline}>{deadlockArticle.title}</h3>
              <p className={styles.caseArticleExcerpt}>{deadlockArticle.description}</p>
              <div className={styles.caseActions}>
                <button
                  type="button"
                  className={styles.caseActionBtn}
                  onClick={() => setModalArticle(deadlockArticle)}
                >
                  {copy.readFull}
                </button>
                {deadlockHref && (
                  <a
                    href={deadlockHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.caseActionLink}
                  >
                    {copy.openSource}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className={styles.caseArticleExcerpt}>{copy.noArticleYet}</p>
          )}

          {deadlockCover && (
            <div className={styles.sharpMedia}>
              <img
                src={deadlockCover}
                alt={deadlockArticle?.title ?? "Deadlock"}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          <div className={styles.caseDivider} />
          <div className={styles.caseCounterRow}>
            <span>02 / 05</span>
            <span>VALVE · STEAM &amp; FORUM RSS</span>
          </div>
        </div>
      </section>

      {/* 6C. CASE STUDY 03 / 04 — COUNTER-STRIKE 2 */}
      <section id="case-cs2" className={`${styles.sheet} ${styles.sheetBlack}`}>
        <div className={styles.gutter}>
          <h2 className={styles.caseTitle}>COUNTER-STRIKE 2</h2>
          <p className={styles.caseReading}>{copy.cs2Sub}</p>

          {cs2Article ? (
            <div className={styles.caseBody}>
              <h3 className={styles.caseArticleHeadline}>{cs2Article.title}</h3>
              <p className={styles.caseArticleExcerpt}>{cs2Article.description}</p>
              <div className={styles.caseActions}>
                <button
                  type="button"
                  className={styles.caseActionBtn}
                  onClick={() => setModalArticle(cs2Article)}
                >
                  {copy.readFull}
                </button>
                {cs2Href && (
                  <a
                    href={cs2Href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.caseActionLink}
                  >
                    {copy.openSource}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className={styles.caseArticleExcerpt}>{copy.noArticleYet}</p>
          )}

          {cs2Cover && (
            <div className={styles.sharpMedia}>
              <img
                src={cs2Cover}
                alt={cs2Article?.title ?? "Counter-Strike 2"}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          <div className={styles.caseDivider} />
          <div className={styles.caseCounterRow}>
            <span>03 / 05</span>
            <span>STEAM WEB API</span>
          </div>
        </div>
      </section>

      {/* 6D. CASE STUDY 04 / 05 — DOTA 2 */}
      <section id="case-dota2" className={`${styles.sheet} ${styles.sheetBlack}`}>
        <div className={styles.gutter}>
          <h2 className={styles.caseTitle}>DOTA 2</h2>
          <p className={styles.caseReading}>{copy.dota2Sub}</p>

          {dota2Article ? (
            <div className={styles.caseBody}>
              <h3 className={styles.caseArticleHeadline}>{dota2Article.title}</h3>
              <p className={styles.caseArticleExcerpt}>{dota2Article.description}</p>
              <div className={styles.caseActions}>
                <button
                  type="button"
                  className={styles.caseActionBtn}
                  onClick={() => setModalArticle(dota2Article)}
                >
                  {copy.readFull}
                </button>
                {dota2Href && (
                  <a
                    href={dota2Href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.caseActionLink}
                  >
                    {copy.openSource}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className={styles.caseArticleExcerpt}>{copy.noArticleYet}</p>
          )}

          {dota2Cover && (
            <div className={styles.sharpMedia}>
              <img
                src={dota2Cover}
                alt={dota2Article?.title ?? "Dota 2"}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          <div className={styles.caseDivider} />
          <div className={styles.caseCounterRow}>
            <span>04 / 05</span>
            <span>VALVE · STEAM WEB API</span>
          </div>
        </div>
      </section>

      {/* 6E. CASE STUDY 05 / 05 — CLASH LFG INTERACTIVE */}
      <section id="case-clash" className={`${styles.sheet} ${styles.sheetBlack}`}>
        <div className={styles.gutter}>
          <h2 className={styles.caseTitle}>CLASH LFG</h2>
          <p className={styles.caseReading}>{copy.clashSub}</p>

          <div className={styles.clashHeaderMeta}>
            <span>{nextClash ? nextClash.cup_title : copy.clashDefaultCup}</span>
            <span>
              {copy.clashFilled} {filledCount} / 5
            </span>
            {nextClash && (
              <span>
                {copy.clashStart}: {formatDateTimeRu(nextClash.start_unix, locale)}
              </span>
            )}
          </div>

          <div className={styles.lfgGrid}>
            {roles.map((r) => {
              const isSelf = r.user === SELF_MARKER;
              const isFree = r.user === null;
              const playerText = isSelf ? copy.clashYou : (r.user ?? copy.clashFree);

              return (
                <div key={r.code} className={styles.lfgRow}>
                  <span className={styles.lfgLane}>{r.label}</span>
                  <span className={`${styles.lfgPlayer} ${isSelf ? styles.lfgPlayerSelf : ""}`}>
                    {playerText}
                  </span>
                  <button
                    type="button"
                    className={`${styles.lfgBtn} ${
                      isSelf
                        ? styles.lfgBtnSelf
                        : isFree
                          ? styles.lfgBtnOpen
                          : styles.lfgBtnTaken
                    }`}
                    disabled={!isFree && !isSelf}
                    onClick={() => toggleRole(r.code)}
                  >
                    {isSelf ? copy.clashRelease : isFree ? copy.clashClaim : copy.clashTaken}
                  </button>
                </div>
              );
            })}
          </div>

          <div className={styles.lfgFooterAction}>
            <button type="button" className={styles.lfgLeaveBtn} onClick={leaveRoster}>
              {copy.clashLeave}
            </button>
          </div>

          <div className={styles.caseDivider} />
          <div className={styles.caseCounterRow}>
            <span>05 / 05</span>
            <span>DISCORD COMPONENTS V2</span>
          </div>
        </div>
      </section>

      {/* 7. PRESS CHARCOAL (#1f1f1f) NEWS COLLAGE PANEL */}
      <section id="news-collage" className={styles.collageStage}>
        <div className={styles.gutter}>
          <div className={styles.collagePanel}>
            <div className={styles.collageBackdropWord} aria-hidden="true">
              {copy.newsCollageTitle}
            </div>

            <div className={styles.collageCards}>
              {collageCards.map((item) => {
                const thumb = safeImageUrl(item.article.image_url);
                return (
                  <article key={item.id} className={`${styles.collageCard} ${item.tiltClass}`}>
                    <span className={styles.collageTag}>{item.tag}</span>
                    {thumb && (
                      <div className={styles.collageThumb}>
                        <img
                          src={thumb}
                          alt={item.article.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <h3 className={styles.collageHeadline}>{item.article.title}</h3>
                    <button
                      type="button"
                      className={styles.collageReadBtn}
                      onClick={() => setModalArticle(item.article)}
                    >
                      {copy.newsReadMore}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. KHAKI PANEL (#c7c5ac) PATCH PULSE CTA SHEET */}
      <section className={`${styles.sheet} ${styles.sheetKhaki}`}>
        <div className={styles.gutter}>
          <div className={styles.khakiLockup}>
            <div className={styles.khakiTopWord}>PATCH</div>
            <div className={styles.khakiSplitRow}>
              <span className={styles.khakiSplitWord}>PU</span>
              <svg
                className={styles.khakiArrows}
                viewBox="0 0 180 120"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M22 18 C52 34, 68 58, 76 92 M54 78 L76 94 L90 70"
                  stroke="#f51c20"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M158 18 C128 36, 114 58, 106 92 M92 70 L106 94 L128 78"
                  stroke="#f51c20"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className={styles.khakiSplitWord}>LSE</span>
            </div>
          </div>

          <div className={styles.ctaPair}>
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaRedBtn}
            >
              {copy.ctaAdd}
            </a>
            <button type="button" className={styles.ctaBoneBtn} onClick={handleCopyInvite}>
              {copyState === "ok"
                ? copy.ctaCopied
                : copyState === "err"
                  ? copy.ctaCopyErr
                  : copy.ctaCopy}
            </button>
          </div>
        </div>
      </section>

      {/* 9. SOOT BLACK (#121212) VIDEO TILE FOOTER */}
      <footer className={`${styles.sheet} ${styles.sheetFooter}`}>
        <div className={styles.gutter}>
          <div className={styles.footerGiant}>PULSE</div>

          <div className={styles.tileRow}>
            {copy.footerTiles.map((tile) => (
              <div key={tile.cmd} className={styles.cmdTile}>
                <span className={styles.cmdTileName}>{tile.cmd}</span>
                <span className={styles.cmdTileNote}>{tile.note}</span>
              </div>
            ))}
          </div>

          <div className={styles.footerRule} />

          <div className={styles.footerBottom}>
            <div className={styles.footerLinks}>
              <Link href="/" className={styles.footerLink}>
                {copy.footerLinks.standard}
              </Link>
              <Link href="/fresh" className={styles.footerLink}>
                /FRESH
              </Link>
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                {copy.footerLinks.add}
              </a>
              <a href="#play-voice" className={styles.footerLink}>
                {copy.footerLinks.voice}
              </a>
              <a href="#case-lol" className={styles.footerLink}>
                {copy.footerLinks.cases}
              </a>
              <a href="#news-collage" className={styles.footerLink}>
                {copy.footerLinks.news}
              </a>
            </div>
            <p className={styles.footerLegal}>
              PATCHPULSE v{overview.bot.version} · {copy.legalNote}
            </p>
          </div>
        </div>
      </footer>

      {/* FULL ARTICLE MODAL IN HERO COLLECTIVE COLORS (ZERO SHADOW) */}
      <Dialog
        open={Boolean(modalArticle)}
        onClose={() => setModalArticle(null)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              bgcolor: "#121212",
              color: "#f4f3e3",
              borderRadius: "24px",
              border: "1px solid #2b2b2b",
              boxShadow: "none",
              backgroundImage: "none",
            },
          },
        }}
      >
        {modalArticle && (
          <>
            <DialogTitle
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                fontFamily: "var(--hc-font-anton), var(--hc-font-cyr), Arial, sans-serif",
                textTransform: "uppercase",
                fontSize: "1.6rem",
                lineHeight: 1.05,
                color: "#f4f3e3",
                borderBottom: "1px solid #2b2b2b",
              }}
            >
              <span>{modalArticle.title}</span>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setModalArticle(null)}
                aria-label={copy.closeLabel}
              >
                ✕
              </button>
            </DialogTitle>
            <DialogContent
              sx={{
                pt: 2.5,
                color: "#f4f3e3",
                fontSize: "0.94rem",
                lineHeight: 1.65,
                display: "flex",
                flexDirection: "column",
                gap: 2,
                "& .dc-text, & .dc-para, & .dc-list li": {
                  color: "#f4f3e3",
                },
                "& .dc-section-heading, & .dc-group, & strong": {
                  color: "#f4f3e3",
                },
                "& .dc-sub": {
                  color: "#b0afa4",
                },
                "& .dc-inline-link": {
                  color: "#f51c20",
                  textDecoration: "underline",
                },
              }}
            >
              {modalCoverHref && (
                <div className={styles.sharpMediaModal}>
                  <img src={modalCoverHref} alt={modalArticle.title} />
                </div>
              )}
              <SafeMarkdown text={modalArticle.full_description || modalArticle.description} />
              {modalSourceHref && (
                <div>
                  <a
                    href={modalSourceHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.caseActionLink}
                  >
                    {copy.openSource}
                  </a>
                </div>
              )}
            </DialogContent>
          </>
        )}
      </Dialog>
    </div>
  );
}
