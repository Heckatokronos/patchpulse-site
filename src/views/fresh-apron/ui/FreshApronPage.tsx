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
import { DISCORD_INVITE_URL, safeHttpUrl, safeImageUrl, type GameKey } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import styles from "./FreshApron.module.css";

interface FreshApronPageProps {
  initialOverview: PublicOverview;
}

type CatalogTab = "games" | "voice";

interface GameCardItem {
  key: GameKey;
  badge: string;
  title: string;
  priceTag: string;
  summary: string;
  cover: string | null;
  article: PublicArticle | null;
}

export function FreshApronPage({ initialOverview }: FreshApronPageProps) {
  const { locale, setLocale } = useLocale();
  const [overview, setOverview] = useState<PublicOverview>(initialOverview);
  const [activeTab, setActiveTab] = useState<CatalogTab>("games");
  const [finderGame, setFinderGame] = useState<GameKey>("lol");
  const [finderVoice, setFinderVoice] = useState<VoiceKey>(
    locale === "en" ? "en-female" : "ru-male",
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalArticle, setModalArticle] = useState<PublicArticle | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "err">("idle");

  // Live Clash LFG sandbox
  const { roles, filledCount, toggleRole, leaveRoster } = useLfgRoles();

  // Live TTS playback via /api/tts-sample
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
        // Keep current overview snapshot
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
            navGames: "ИГРЫ",
            navVoice: "ОЗВУЧКА",
            navClash: "CLASH",
            navFaq: "FAQ",
            navMain: "ОСНОВНОЙ",
            navAdd: "ДОБАВИТЬ БОТА",
            heroCta: "Добавить в Discord",
            tabGames: "ИГРЫ",
            tabVoice: "ГОЛОС",
            finderLeadBefore: "Соберите идеальную ",
            finderLeadBold: "настройку сервера",
            finderLeadAfter: " за три клика",
            finderGameLabel: "Какая игра главная?",
            finderVoiceLabel: "Какой голос в войсе?",
            finderLangLabel: "Язык новостей Riot",
            finderBtn: "Примерить",
            catalogLeadBefore: "Свежие ",
            catalogLeadBold: "ленты и голоса",
            catalogLeadAfter: " прямо из кэша бота",
            priceFree: "0 ₽ · Бесплатно",
            readMore: "Читать патч",
            listenVoice: "Послушать голос",
            stopVoice: "Остановить",
            loadingVoice: "Загрузка...",
            voiceUnavailable: "Демо-звук временно недоступен",
            switchToVoice: "Переключить на голоса TTS",
            switchToGames: "Переключить на новости игр",
            benefitsBefore: "Почему команды ",
            benefitsBold: "выбирают PatchPulse",
            benefitsAfter: " для Discord",
            benefits: [
              {
                title: "Патчи без простыней",
                body: "Группировка правок по героям и картам, а полный список открывается по кнопке.",
              },
              {
                title: "Автособытия Clash",
                body: "Бот сам ставит расписание в события Discord и напоминает перед стартом.",
              },
              {
                title: "Старт речи ~1.2 сек",
                body: "Пишете в ЛС боту, он заходит в войс и говорит с автоподбором RU/EN.",
              },
              {
                title: "Без логов и спама",
                body: "Тексты озвучки не сохраняются на диск. Вся настройка за минуту в /setup.",
              },
            ],
            clashChip: "Интерактивная песочница /clash_lfg",
            clashDefaultCup: "Bandle City Cup · День 1",
            clashFilled: "Собрано",
            clashStart: "Старт:",
            clashFree: "свободно",
            clashClaim: "Занять",
            clashRelease: "Сняться",
            clashTaken: "Занято",
            clashLeave: "Покинуть состав",
            clashYou: "@Ты",
            ribbonText:
              "PATCHPULSE * СВЕЖИЕ ПАТЧИ * СБОР НА CLASH * ПРИВАТНАЯ ОЗВУЧКА В ВОЙСЕ * БЕЗ РЕКЛАМЫ * ",
            reviewsBefore: "Живой ",
            reviewsBold: "пульс серверов",
            reviewsAfter: " и ротация недели",
            reviewCards: {
              uptimeTitle: "Аптайм и телеметрия",
              statusTitle: "Статус League of Legends",
              rotationTitle: "Бесплатные чемпионы",
              statusOk: "Все серверы Riot работают штатно, активных сбоев нет.",
              statusAlertsPrefix: "Обнаружено активных уведомлений Riot:",
              rotationEmpty: "Ротация появится после ближайшего цикла опроса Riot API.",
              uptimeLiveSuffix: "серверов подключено. Источники Riot и Steam под постоянным контролем.",
              uptimeDemo: "Демо-снимок активен. Бот проверяет ленты каждые несколько минут.",
            },
            faqBefore: "Частые ",
            faqBold: "вопросы",
            faqAfter: " перед добавлением",
            faqCta: "Пригласить на сервер",
            faqs: [
              {
                q: "Нужно ли регистрироваться на сайте или настраивать веб-панель?",
                a: "Нет. После добавления бота достаточно выполнить одну команду /setup прямо в Discord и выбрать каналы для игр, Clash и язык сервера.",
              },
              {
                q: "Как работает голосовая озвучка без микрофона?",
                a: "Зайдите в любой голосовой канал на сервере и напишите боту в личные сообщения (или вызовите /say). Бот очистит ссылки, сам подберёт русский или английский голос и прочитает фразу.",
              },
              {
                q: "Сохраняет ли бот мои голосовые сообщения?",
                a: "Никогда. Текст синтезируется в реальном времени и не записывается ни в базу данных, ни в журналы сервера.",
              },
              {
                q: "Можно ли переключить новости League of Legends на английский?",
                a: "Да. Команда /language переключает одновременно интерфейс бота, ленту новостей LoL, переводы статуса серверов и имена чемпионов в /rotation.",
              },
            ],
            closingTitle: "Готовы навести порядок в новостях и войсе сервера?",
            closingCta: "Добавить в Discord",
            closingCopy: "Скопировать ссылку",
            closingCopied: "Ссылка скопирована ✓",
            footerCols: {
              bot: "Бот",
              editions: "Оформление",
              commands: "Команды",
              info: "О проекте",
            },
            footerStandard: "Основной сайт (Material / Liquid)",
            footerHero: "Постер-издание (/hero)",
            footerFresh: "Свежее издание (/fresh)",
            legal:
              "PatchPulse Bot. Бесплатный Discord-бот. Не аффилирован с Riot Games или Valve.",
            closeLabel: "Закрыть",
            openSource: "Открыть оригинал ↗",
            noArticle: "Свежие новости подтянутся после ближайшего цикла опроса.",
          }
        : {
            navGames: "GAMES",
            navVoice: "VOICE",
            navClash: "CLASH",
            navFaq: "FAQ",
            navMain: "MAIN SITE",
            navAdd: "ADD BOT",
            heroCta: "Add to Discord",
            tabGames: "GAMES",
            tabVoice: "VOICE",
            finderLeadBefore: "Build your ideal ",
            finderLeadBold: "server setup",
            finderLeadAfter: " in three clicks",
            finderGameLabel: "Primary game feed?",
            finderVoiceLabel: "Preferred TTS voice?",
            finderLangLabel: "Riot API language",
            finderBtn: "Preview",
            catalogLeadBefore: "Fresh ",
            catalogLeadBold: "feeds & voices",
            catalogLeadAfter: " straight from the live bot",
            priceFree: "$0 · Free Forever",
            readMore: "Read patch",
            listenVoice: "Listen to voice",
            stopVoice: "Stop audio",
            loadingVoice: "Loading...",
            voiceUnavailable: "Voice sample temporarily unavailable",
            switchToVoice: "Switch to TTS voices",
            switchToGames: "Switch to game feeds",
            benefitsBefore: "Why squads ",
            benefitsBold: "pick PatchPulse",
            benefitsAfter: " for Discord",
            benefits: [
              {
                title: "Clean patch cards",
                body: "Hero and map changes grouped neatly, with full notes tucked behind one button.",
              },
              {
                title: "Automatic Clash events",
                body: "Schedules Discord events for upcoming Clash cups and reminds before lock-in.",
              },
              {
                title: "~1.2s voice start",
                body: "DM the bot while in voice and it speaks cleanly with auto EN/RU switching.",
              },
              {
                title: "Zero history or spam",
                body: "Voice phrases are never logged to disk. Complete setup takes 60s via /setup.",
              },
            ],
            clashChip: "Interactive /clash_lfg sandbox",
            clashDefaultCup: "Bandle City Cup · Day 1",
            clashFilled: "Filled",
            clashStart: "Start:",
            clashFree: "open",
            clashClaim: "Claim",
            clashRelease: "Leave slot",
            clashTaken: "Taken",
            clashLeave: "Leave roster",
            clashYou: "@You",
            ribbonText:
              "PATCHPULSE * FRESH PATCH CARDS * CLASH LFG * PRIVATE VOICE TTS * ZERO DASHBOARDS * ",
            reviewsBefore: "Live ",
            reviewsBold: "server pulse",
            reviewsAfter: " and weekly rotation",
            reviewCards: {
              uptimeTitle: "Uptime & telemetry",
              statusTitle: "League of Legends status",
              rotationTitle: "Weekly free champions",
              statusOk: "All Riot servers operational with zero active incidents right now.",
              statusAlertsPrefix: "Active Riot notices detected:",
              rotationEmpty: "Rotation will populate after the next Riot API polling cycle.",
              uptimeLiveSuffix: "connected servers. Riot and Steam feeds monitored continuously.",
              uptimeDemo: "Demo snapshot active. The bot polls official game feeds automatically.",
            },
            faqBefore: "Common ",
            faqBold: "questions",
            faqAfter: " before inviting",
            faqCta: "Invite to Server",
            faqs: [
              {
                q: "Do I need a website account or external dashboard?",
                a: "No. Invite the bot and run a single /setup slash command in Discord to bind channels for games, Clash, and your server language.",
              },
              {
                q: "How does voice TTS work when my mic is off?",
                a: "Join any voice channel on your server and DM the bot (or use /say). It strips raw links, switches between English and Russian automatically, and speaks right away.",
              },
              {
                q: "Does PatchPulse store my voice messages?",
                a: "Never. Text is synthesized on the fly and is never written to disk or log files.",
              },
              {
                q: "Can each server choose its own Riot API language?",
                a: "Yes. /language switches bot replies, League of Legends news feeds, server status translations, and /rotation champion names per server.",
              },
            ],
            closingTitle: "Ready for cleaner game news and effortless voice chat?",
            closingCta: "Add to Discord",
            closingCopy: "Copy invite link",
            closingCopied: "Link copied ✓",
            footerCols: {
              bot: "Bot",
              editions: "Editions",
              commands: "Commands",
              info: "Info",
            },
            footerStandard: "Standard site (Material / Liquid)",
            footerHero: "Poster edition (/hero)",
            footerFresh: "Fresh edition (/fresh)",
            legal:
              "PatchPulse Bot. Free Discord bot. Not affiliated with Riot Games or Valve.",
            closeLabel: "Close",
            openSource: "Open source ↗",
            noArticle: "Fresh posts will populate on the next bot polling cycle.",
          },
    [isRu],
  );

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

  function handleFinderSubmit(e: React.FormEvent) {
    e.preventDefault();
    const targetArticle = overview.news[finderGame][0] ?? null;
    if (activeTab === "voice") {
      void togglePlayVoice(finderVoice);
      return;
    }
    if (targetArticle) {
      setModalArticle(targetArticle);
    } else {
      setActiveTab("voice");
      void togglePlayVoice(finderVoice);
    }
  }

  const gameCards = useMemo<GameCardItem[]>(() => {
    const lol = overview.news.lol[0] ?? null;
    const deadlock = overview.news.deadlock[0] ?? null;
    const cs2 = overview.news.cs2[0] ?? null;
    const dota2 = overview.news.dota2[0] ?? null;
    return [
      {
        key: "lol",
        badge: "RIOT GAMES",
        title: lol ? lol.title : "League of Legends",
        priceTag: copy.priceFree,
        summary: lol ? lol.description : copy.noArticle,
        cover: lol ? safeImageUrl(lol.image_url) : null,
        article: lol,
      },
      {
        key: "deadlock",
        badge: "VALVE · STEAM",
        title: deadlock ? deadlock.title : "Deadlock",
        priceTag: copy.priceFree,
        summary: deadlock ? deadlock.description : copy.noArticle,
        cover: deadlock ? safeImageUrl(deadlock.image_url) : null,
        article: deadlock,
      },
      {
        key: "cs2",
        badge: "STEAM WEB API",
        title: cs2 ? cs2.title : "Counter-Strike 2",
        priceTag: copy.priceFree,
        summary: cs2 ? cs2.description : copy.noArticle,
        cover: cs2 ? safeImageUrl(cs2.image_url) : null,
        article: cs2,
      },
      {
        key: "dota2",
        badge: "VALVE · DOTA 2",
        title: dota2 ? dota2.title : "Dota 2",
        priceTag: copy.priceFree,
        summary: dota2 ? dota2.description : copy.noArticle,
        cover: dota2 ? safeImageUrl(dota2.image_url) : null,
        article: dota2,
      },
    ];
  }, [overview.news, copy.priceFree, copy.noArticle]);

  const nextClash = overview.clash[0] ?? null;
  const modalSourceHref = modalArticle ? safeHttpUrl(modalArticle.url) : null;
  const modalCoverHref = modalArticle ? safeImageUrl(modalArticle.image_url) : null;
  const rotationText = overview.rotation
    ? overview.rotation.free_champions.slice(0, 10).join(", ")
    : copy.reviewCards.rotationEmpty;

  return (
    <div id="top" className={styles.page}>
      {/* 1. CENTERED WORDMARK NAV BAR */}
      <header className={styles.navbar}>
        <div className={styles.navInner}>
          <nav className={styles.navLinks} aria-label="Fresh navigation">
            <a href="#catalog" className={styles.navLink}>
              {copy.navGames}
            </a>
            <a
              href="#catalog"
              className={styles.navLink}
              onClick={() => setActiveTab("voice")}
            >
              {copy.navVoice}
            </a>
            <a href="#clash" className={styles.navLink}>
              {copy.navClash}
            </a>
            <a href="#faq" className={styles.navLink}>
              {copy.navFaq}
            </a>
          </nav>

          <a href="#top" className={styles.wordmark}>
            PATCHPULSE
          </a>

          <div className={styles.navRight}>
            <button
              type="button"
              className={styles.navIconBtn}
              onClick={() => setLocale(isRu ? "en" : "ru")}
              aria-label={isRu ? "Switch to English" : "Переключить на русский"}
            >
              {isRu ? "EN" : "RU"}
            </button>

            <Link href="/" className={styles.navBackLink}>
              ← {copy.navMain}
            </Link>

            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.navLimeBtn}
            >
              {copy.navAdd}
            </a>

            <button
              type="button"
              className={styles.navMenuDot}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE MENU SHEET */}
      {menuOpen && (
        <div className={styles.mobileMenu} role="dialog" aria-modal="true" aria-label="Menu">
          <div className={styles.mobileMenuHead}>
            <span className={styles.wordmark}>PATCHPULSE</span>
            <button
              type="button"
              className={styles.navIconBtn}
              onClick={() => setMenuOpen(false)}
            >
              ✕
            </button>
          </div>
          <div className={styles.mobileMenuLinks}>
            <a href="#catalog" onClick={() => setMenuOpen(false)}>
              {copy.navGames}
            </a>
            <a
              href="#catalog"
              onClick={() => {
                setActiveTab("voice");
                setMenuOpen(false);
              }}
            >
              {copy.navVoice}
            </a>
            <a href="#clash" onClick={() => setMenuOpen(false)}>
              {copy.navClash}
            </a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>
              {copy.navFaq}
            </a>
            <Link href="/" onClick={() => setMenuOpen(false)}>
              ← {copy.footerStandard}
            </Link>
            <Link href="/hero" onClick={() => setMenuOpen(false)}>
              ★ {copy.footerHero}
            </Link>
          </div>
        </div>
      )}

      {/* 2. FRAMED HERO PANEL (35px Paper border, 88px radius) */}
      <section className={styles.heroFrameWrap}>
        <div className={styles.heroPanel}>
          <svg
            className={styles.heroScribbleTop}
            viewBox="0 0 180 90"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M14 66 C48 22, 108 16, 152 38 M132 18 L156 40 L126 52"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <svg
            className={styles.heroScribbleRight}
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M60 12 L60 36 M92 28 L76 44 M104 64 L82 64"
              stroke="#e1e53f"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>

          <h1 className={styles.heroGiantWord}>PATCHPULSE</h1>

          <div className={styles.heroVisualCenter}>
            <img src="/assets/logo.svg" alt="PatchPulse" className={styles.heroEmblem} />
          </div>

          <div className={styles.heroBottomRow}>
            {/* Paper Arrow Pill Button */}
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.paperPillBtn}
            >
              <span>{copy.heroCta}</span>
              <span className={styles.arrowDiscLime} aria-hidden="true">
                →
              </span>
            </a>

            {/* Species-Style Toggle Pill */}
            <div className={styles.speciesToggle} role="tablist" aria-label="Mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "games"}
                className={`${styles.speciesTab} ${
                  activeTab === "games" ? styles.speciesTabActive : ""
                }`}
                onClick={() => setActiveTab("games")}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                  <rect
                    x="3"
                    y="6"
                    width="18"
                    height="12"
                    rx="6"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M8 10v4M6 12h4M15.5 11h.01M17.5 13h.01"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{copy.tabGames}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "voice"}
                className={`${styles.speciesTab} ${
                  activeTab === "voice" ? styles.speciesTabActive : ""
                }`}
                onClick={() => setActiveTab("voice")}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                  <rect
                    x="9"
                    y="3"
                    width="6"
                    height="11"
                    rx="3"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M5 11a7 7 0 0 0 14 0M12 18v3"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{copy.tabVoice}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SETUP FINDER BAR ("MEAL FINDER BAR") */}
      <section className={styles.paperBand}>
        <div className={styles.container}>
          <div className={styles.headingWrapCenter}>
            <h2 className={styles.sectionHeading}>
              {copy.finderLeadBefore}
              <strong className={styles.headingEmphasis}>
                {copy.finderLeadBold}
                <svg
                  className={styles.limeUnderline}
                  viewBox="0 0 240 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 11 C74 4, 166 4, 236 11"
                    stroke="#e1e53f"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </strong>
              {copy.finderLeadAfter}
            </h2>
          </div>

          <form className={styles.finderBar} onSubmit={handleFinderSubmit}>
            <label className={styles.finderField}>
              <span className={styles.finderLabel}>{copy.finderGameLabel}</span>
              <select
                className={styles.finderSelect}
                value={finderGame}
                onChange={(e) => {
                  setFinderGame(e.target.value as GameKey);
                  setActiveTab("games");
                }}
              >
                <option value="lol">League of Legends</option>
                <option value="deadlock">Deadlock</option>
                <option value="cs2">Counter-Strike 2</option>
                <option value="dota2">Dota 2</option>
              </select>
            </label>

            <label className={styles.finderField}>
              <span className={styles.finderLabel}>{copy.finderVoiceLabel}</span>
              <select
                className={styles.finderSelect}
                value={finderVoice}
                onChange={(e) => {
                  setFinderVoice(e.target.value as VoiceKey);
                  setActiveTab("voice");
                }}
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.key} value={v.key}>
                    {isRu ? v.titleRu : v.titleEn} ({isRu ? v.subRu : v.subEn})
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.finderField}>
              <span className={styles.finderLabel}>{copy.finderLangLabel}</span>
              <select
                className={styles.finderSelect}
                value={locale}
                onChange={(e) => setLocale(e.target.value === "ru" ? "ru" : "en")}
              >
                <option value="en">English (en-US)</option>
                <option value="ru">Русский (ru-RU)</option>
              </select>
            </label>

            <button type="submit" className={styles.finderSubmit}>
              <span>{copy.finderBtn}</span>
              <span className={styles.arrowDiscWhite} aria-hidden="true">
                →
              </span>
            </button>
          </form>
        </div>
      </section>

      {/* 4. CLOUD GRAY CARD GRID (3-COLUMN CATALOG FOR GAMES / VOICE) */}
      <section id="catalog" className={styles.paperBand}>
        <div className={styles.container}>
          <div className={styles.catalogHeader}>
            <h2 className={styles.sectionHeading}>
              {copy.catalogLeadBefore}
              <strong className={styles.headingEmphasis}>
                {copy.catalogLeadBold}
                <svg
                  className={styles.limeUnderline}
                  viewBox="0 0 220 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 11 C72 4, 152 4, 216 11"
                    stroke="#e1e53f"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </strong>
              {copy.catalogLeadAfter}
            </h2>

            <svg
              className={styles.carrotSpark}
              viewBox="0 0 88 76"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M16 58 C24 30, 44 18, 72 16 M54 8 L74 16 L60 32"
                stroke="#ec7357"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {activeTab === "games" ? (
            <div className={styles.productGrid}>
              {gameCards.map((card) => (
                <article key={card.key} className={styles.cloudCard}>
                  <span className={styles.cloudBadge}>{card.badge}</span>
                  <div className={styles.cloudVisual}>
                    {card.cover ? (
                      <img
                        src={card.cover}
                        alt={card.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <img src="/assets/banner.svg" alt={card.title} loading="lazy" decoding="async" />
                    )}
                  </div>
                  <h3 className={styles.cloudCardTitle}>{card.title}</h3>
                  <div className={styles.paprikaPrice}>{card.priceTag}</div>
                  <p className={styles.cloudCardDesc}>{card.summary}</p>
                  {card.article && (
                    <button
                      type="button"
                      className={styles.cloudCardLink}
                      onClick={() => setModalArticle(card.article)}
                    >
                      {copy.readMore} →
                    </button>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <>
              <div className={styles.voiceCatalogGrid}>
                {VOICE_OPTIONS.map((opt) => {
                  const isPlaying = playState === "playing" && playingKey === opt.key;
                  const isLoading = playState === "loading" && playingKey === opt.key;
                  return (
                    <article key={opt.key} className={styles.cloudCard}>
                      <span className={styles.cloudBadge}>{opt.edgeId}</span>
                      <div className={styles.voiceOrbWrap}>
                        <button
                          type="button"
                          className={`${styles.voicePlayOrb} ${
                            isPlaying ? styles.voicePlayOrbActive : ""
                          }`}
                          onClick={() => void togglePlayVoice(opt.key)}
                          disabled={isLoading}
                          aria-label={isPlaying ? copy.stopVoice : copy.listenVoice}
                        >
                          {isLoading ? "…" : isPlaying ? "■" : "▶"}
                        </button>
                      </div>
                      <h3 className={styles.cloudCardTitle}>
                        {isRu ? opt.titleRu : opt.titleEn}
                      </h3>
                      <div className={styles.paprikaPrice}>{copy.priceFree}</div>
                      <p className={styles.cloudCardDesc}>«{opt.sampleText}»</p>
                      <button
                        type="button"
                        className={styles.cloudCardLink}
                        onClick={() => void togglePlayVoice(opt.key)}
                        disabled={isLoading}
                      >
                        {isLoading
                          ? copy.loadingVoice
                          : isPlaying
                            ? copy.stopVoice
                            : copy.listenVoice}
                      </button>
                    </article>
                  );
                })}
              </div>
              {playError && <p className={styles.voiceError}>{playError}</p>}
            </>
          )}

          <div className={styles.centerAction}>
            <button
              type="button"
              className={styles.cloudPillBtn}
              onClick={() => setActiveTab((prev) => (prev === "games" ? "voice" : "games"))}
            >
              <span>{activeTab === "games" ? copy.switchToVoice : copy.switchToGames}</span>
              <span className={styles.arrowDiscWhite} aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* CURVED TRANSITION INTO OAT CANVAS */}
      <div className={styles.curveTopOat} aria-hidden="true">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none">
          <path d="M0,90 C420,0 1020,0 1440,90 L1440,90 L0,90 Z" fill="#f4f1eb" />
        </svg>
      </div>

      {/* 5. OAT CANVAS BENEFITS & INTERACTIVE CLASH LFG */}
      <section id="clash" className={styles.oatBand}>
        <div className={styles.container}>
          <div className={styles.headingWrapCenter}>
            <h2 className={styles.sectionHeading}>
              {copy.benefitsBefore}
              <strong className={styles.headingEmphasis}>
                {copy.benefitsBold}
                <svg
                  className={styles.limeUnderline}
                  viewBox="0 0 240 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 11 C74 4, 166 4, 236 11"
                    stroke="#e1e53f"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </strong>
              {copy.benefitsAfter}
            </h2>
          </div>

          <div className={styles.benefitsStage}>
            <div className={styles.benefitCol}>
              {copy.benefits.slice(0, 2).map((item) => (
                <div key={item.title} className={styles.benefitCard}>
                  <span className={styles.limeCheckDisc} aria-hidden="true">
                    ✓
                  </span>
                  <h3 className={styles.benefitTitle}>{item.title}</h3>
                  <p className={styles.benefitBody}>{item.body}</p>
                </div>
              ))}
            </div>

            {/* Central interactive Clash LFG card */}
            <div className={styles.clashCenterCard}>
              <div className={styles.clashChip}>{copy.clashChip}</div>
              <h3 className={styles.clashTitle}>
                {nextClash ? nextClash.cup_title : copy.clashDefaultCup}
              </h3>
              <p className={styles.clashMeta}>
                {copy.clashFilled} {filledCount}/5
                {nextClash
                  ? ` · ${copy.clashStart} ${formatDateTimeRu(nextClash.start_unix, locale)}`
                  : ""}
              </p>

              <div className={styles.clashRoles}>
                {roles.map((r) => {
                  const isSelf = r.user === SELF_MARKER;
                  const isFree = r.user === null;
                  const player = isSelf ? copy.clashYou : (r.user ?? copy.clashFree);
                  return (
                    <div key={r.code} className={styles.clashRoleRow}>
                      <div className={styles.clashRoleInfo}>
                        <span className={styles.clashRoleLane}>{r.label}</span>
                        <span className={styles.clashRolePlayer}>{player}</span>
                      </div>
                      <button
                        type="button"
                        className={`${styles.clashRoleBtn} ${
                          isSelf
                            ? styles.clashRoleBtnSelf
                            : isFree
                              ? styles.clashRoleBtnFree
                              : styles.clashRoleBtnTaken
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

              <button type="button" className={styles.clashLeaveBtn} onClick={leaveRoster}>
                {copy.clashLeave}
              </button>
            </div>

            <div className={styles.benefitCol}>
              {copy.benefits.slice(2, 4).map((item) => (
                <div key={item.title} className={styles.benefitCard}>
                  <span className={styles.limeCheckDisc} aria-hidden="true">
                    ✓
                  </span>
                  <h3 className={styles.benefitTitle}>{item.title}</h3>
                  <p className={styles.benefitBody}>{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 6. LIME ZEST SNAKING TEXT RIBBON + LIVE PULSE REVIEW CARDS */}
        <div className={styles.ribbonBand}>
          <div className={styles.limeRibbonTrack} aria-hidden="true">
            <div className={styles.limeRibbonText}>
              <span>{copy.ribbonText}</span>
              <span>{copy.ribbonText}</span>
            </div>
          </div>

          <div className={styles.container}>
            <div className={styles.headingWrapCenter}>
              <h2 className={styles.sectionHeading}>
                {copy.reviewsBefore}
                <strong className={styles.headingEmphasis}>{copy.reviewsBold}</strong>
                {copy.reviewsAfter}
              </h2>
            </div>

            <div className={styles.reviewGrid}>
              <article className={styles.reviewCard}>
                <div className={styles.reviewHead}>
                  <span className={styles.reviewAvatar}>PP</span>
                  <div>
                    <h3 className={styles.reviewName}>{copy.reviewCards.uptimeTitle}</h3>
                    <span className={styles.reviewDate}>
                      v{overview.bot.version} · {formatUptime(overview.bot.uptime_secs, locale)}
                    </span>
                  </div>
                </div>
                <div className={styles.reviewStars} aria-hidden="true">
                  ★★★★★
                </div>
                <p className={styles.reviewBody}>
                  {overview.source === "live"
                    ? `${overview.bot.guilds_count} ${copy.reviewCards.uptimeLiveSuffix}`
                    : copy.reviewCards.uptimeDemo}
                </p>
              </article>

              <article className={styles.reviewCard}>
                <div className={styles.reviewHead}>
                  <span className={styles.reviewAvatar}>
                    {overview.status.platform.toUpperCase().slice(0, 3)}
                  </span>
                  <div>
                    <h3 className={styles.reviewName}>{copy.reviewCards.statusTitle}</h3>
                    <span className={styles.reviewDate}>
                      {overview.status.platform.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className={styles.reviewStars} aria-hidden="true">
                  ★★★★★
                </div>
                <p className={styles.reviewBody}>
                  {overview.status.alerts.length === 0
                    ? copy.reviewCards.statusOk
                    : `${copy.reviewCards.statusAlertsPrefix} ${overview.status.alerts.length}`}
                </p>
              </article>

              <article className={styles.reviewCard}>
                <div className={styles.reviewHead}>
                  <span className={styles.reviewAvatar}>↻</span>
                  <div>
                    <h3 className={styles.reviewName}>{copy.reviewCards.rotationTitle}</h3>
                    <span className={styles.reviewDate}>/rotation</span>
                  </div>
                </div>
                <div className={styles.reviewStars} aria-hidden="true">
                  ★★★★★
                </div>
                <p className={styles.reviewBody}>{rotationText}</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* CURVED EXIT BACK TO PAPER */}
      <div className={styles.curveBottomOat} aria-hidden="true">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none">
          <path d="M0,0 C420,90 1020,90 1440,0 L1440,0 L0,0 Z" fill="#f4f1eb" />
        </svg>
      </div>

      {/* 7. TWO-COLUMN FAQ ACCORDION */}
      <section id="faq" className={styles.paperBand}>
        <div className={styles.container}>
          <div className={styles.faqGrid}>
            <div className={styles.faqLeft}>
              <h2 className={styles.sectionHeading}>
                {copy.faqBefore}
                <strong className={styles.headingEmphasis}>
                  {copy.faqBold}
                  <svg
                    className={styles.limeUnderline}
                    viewBox="0 0 180 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 11 C56 4, 124 4, 176 11"
                      stroke="#e1e53f"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </strong>
                {copy.faqAfter}
              </h2>

              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.limePillBtn}
              >
                <span>{copy.faqCta}</span>
                <span className={styles.arrowDiscWhite} aria-hidden="true">
                  →
                </span>
              </a>
            </div>

            <div className={styles.faqRight}>
              {copy.faqs.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.q} className={styles.faqRow}>
                    <button
                      type="button"
                      className={styles.faqTrigger}
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    >
                      <span className={styles.faqQuestion}>{item.q}</span>
                      <span className={styles.faqPlusDisc} aria-hidden="true">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && <p className={styles.faqAnswer}>{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. ARCHED PHOTO CTA BLOCK MELTING INTO BUTCHER GREEN FOOTER */}
      <section className={styles.closingWrap}>
        <div className={styles.archedBlock}>
          <div className={styles.archedFadeOverlay} />
          <div className={styles.container}>
            <div className={styles.archedContent}>
              <h2 className={styles.archedHeading}>{copy.closingTitle}</h2>
              <div className={styles.archedActions}>
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.limePillBtn}
                >
                  <span>{copy.closingCta}</span>
                  <span className={styles.arrowDiscWhite} aria-hidden="true">
                    →
                  </span>
                </a>
                <button
                  type="button"
                  className={styles.copyGhostLink}
                  onClick={() => void handleCopyInvite()}
                >
                  {copyState === "ok" ? copy.closingCopied : copy.closingCopy}
                </button>
              </div>
            </div>
            <div className={styles.archedRule} />
          </div>
        </div>

        {/* 9. BUTCHER GREEN (#204e4a) FOOTER */}
        <footer className={styles.footer}>
          <div className={styles.container}>
            <div className={styles.footerCols}>
              <div>
                <h3 className={styles.footerHeading}>{copy.footerCols.bot}</h3>
                <a href="#catalog" className={styles.footerLink}>
                  {copy.navGames}
                </a>
                <a
                  href="#catalog"
                  className={styles.footerLink}
                  onClick={() => setActiveTab("voice")}
                >
                  {copy.navVoice}
                </a>
                <a href="#clash" className={styles.footerLink}>
                  {copy.navClash}
                </a>
                <a href="#faq" className={styles.footerLink}>
                  {copy.navFaq}
                </a>
              </div>

              <div>
                <h3 className={styles.footerHeading}>{copy.footerCols.editions}</h3>
                <Link href="/" className={styles.footerLink}>
                  {copy.footerStandard}
                </Link>
                <Link href="/hero" className={styles.footerLink}>
                  {copy.footerHero}
                </Link>
                <Link href="/fresh" className={styles.footerLink}>
                  {copy.footerFresh}
                </Link>
              </div>

              <div>
                <h3 className={styles.footerHeading}>{copy.footerCols.commands}</h3>
                <span className={styles.footerTextItem}>/setup · /language</span>
                <span className={styles.footerTextItem}>/news · /status · /rotation</span>
                <span className={styles.footerTextItem}>/clash · /clash_lfg</span>
                <span className={styles.footerTextItem}>/say · /voice · /stop</span>
              </div>

              <div>
                <h3 className={styles.footerHeading}>{copy.footerCols.info}</h3>
                <div className={styles.footerDiscRow}>
                  <Link href="/" className={styles.footerLimeDisc} title={copy.footerStandard}>
                    M3
                  </Link>
                  <Link href="/hero" className={styles.footerLimeDisc} title={copy.footerHero}>
                    HC
                  </Link>
                  <a
                    href={DISCORD_INVITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.footerLimeDisc}
                    title={copy.closingCta}
                  >
                    DC
                  </a>
                </div>
                <p className={styles.footerLegal}>
                  v{overview.bot.version} · {copy.legal}
                </p>
              </div>
            </div>
          </div>
        </footer>
      </section>

      {/* ARTICLE MODAL (PAPER + BUTCHER GREEN) */}
      <Dialog
        open={Boolean(modalArticle)}
        onClose={() => setModalArticle(null)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              bgcolor: "#ffffff",
              color: "#204e4a",
              borderRadius: "30px",
              boxShadow: "rgba(0, 0, 0, 0.08) 0px 6px 34px 0px",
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
                fontFamily: "var(--vd-font-manrope), sans-serif",
                fontWeight: 700,
                fontSize: "1.25rem",
                color: "#204e4a",
                borderBottom: "1px solid #e4e8e6",
              }}
            >
              <span>{modalArticle.title}</span>
              <button
                type="button"
                className={styles.modalCloseDisc}
                onClick={() => setModalArticle(null)}
                aria-label={copy.closeLabel}
              >
                ✕
              </button>
            </DialogTitle>
            <DialogContent
              sx={{
                pt: 2.5,
                color: "#204e4a",
                fontFamily: "var(--vd-font-manrope), sans-serif",
                fontSize: "0.95rem",
                lineHeight: 1.65,
                display: "flex",
                flexDirection: "column",
                gap: 2,
                "& .dc-text, & .dc-para, & .dc-list li": {
                  color: "#204e4a",
                },
                "& .dc-section-heading, & .dc-group, & strong": {
                  color: "#204e4a",
                },
                "& .dc-sub": {
                  color: "#666666",
                },
                "& .dc-inline-link": {
                  color: "#c1452e",
                  textDecoration: "underline",
                },
              }}
            >
              {modalCoverHref && (
                <div className={styles.modalCover}>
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
                    className={styles.cloudCardLink}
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
