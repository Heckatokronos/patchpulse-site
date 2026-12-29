"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useOverview } from "@/entities/bot";
import { TtsVoiceLab } from "@/features/tts-playground";
import { GAME_KEYS, type GameKey } from "@/shared";
import { DiscordPreview, type PreviewTab } from "@/widgets/discord-preview";
import { OpeningSection } from "@/widgets/opening";
import {
  MorphStage,
  STORY_CHAPTER_ORDER,
  StoryChapters,
  chapterToStageTarget,
  resolveActiveChapter,
  type ChapterRect,
  type StageMode,
  type StageTarget,
  type StoryChapterId,
  type StoryInteractiveChapterId,
} from "@/widgets/story-showcase";

const CHAPTER_HASH_MAP: Record<string, StoryInteractiveChapterId> = {
  "#features": "patches",
  "#clash": "clash",
  "#tts": "tts",
  "#profile": "profile",
};

const CHAPTER_ELEMENT_ID: Record<StoryInteractiveChapterId, string> = {
  patches: "features",
  clash: "clash",
  tts: "tts",
  profile: "profile",
};

function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/**
 * Координирует резиновый 4-главный сторителлинг и липкую сцену-метаморфозу
 * (DiscordPreview <-> TtsVoiceLab) на уровне слоя views без перекрёстных импортов виджетов.
 */
export function HomeInteractive() {
  const { overview } = useOverview();
  const [activeChapter, setActiveChapter] = useState<StoryChapterId>("hero");
  const [stageMode, setStageMode] = useState<StageMode>("discord");
  const [previewTab, setPreviewTab] = useState<PreviewTab>("news");
  const [selectedGame, setSelectedGame] = useState<GameKey>(
    () => GAME_KEYS.find((g) => overview.news[g].length > 0) ?? GAME_KEYS[0],
  );
  const [morphDir, setMorphDir] = useState<1 | -1>(1);
  const [hasMorphed, setHasMorphed] = useState(false);
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Record<StoryInteractiveChapterId, HTMLElement | null>>({
    patches: null,
    clash: null,
    tts: null,
    profile: null,
  });

  const prevChapterRef = useRef<StoryChapterId>("hero");
  const stageModeRef = useRef<StageMode>("discord");
  const programmaticLockUntilRef = useRef<number>(0);
  const isTtsActiveRef = useRef<boolean>(false);

  const applyChapterTarget = useCallback(
    (nextChapter: StoryChapterId, customTarget?: StageTarget) => {
      const prevIdx = STORY_CHAPTER_ORDER.indexOf(prevChapterRef.current);
      const nextIdx = STORY_CHAPTER_ORDER.indexOf(nextChapter);
      setMorphDir(nextIdx >= prevIdx ? 1 : -1);
      prevChapterRef.current = nextChapter;
      setActiveChapter(nextChapter);

      const target = customTarget ?? chapterToStageTarget(nextChapter);
      if (stageModeRef.current !== target.mode) {
        stageModeRef.current = target.mode;
        setHasMorphed(true);
        setStageMode(target.mode);
      }
      if (target.mode === "discord" && target.tab) {
        setPreviewTab(target.tab);
      }
    },
    [],
  );

  const lockProgrammaticScroll = useCallback((behavior: ScrollBehavior) => {
    programmaticLockUntilRef.current = behavior === "smooth" ? Date.now() + 1250 : 0;
  }, []);

  const handleTtsPlayStateChange = useCallback((active: boolean) => {
    isTtsActiveRef.current = active;
    setIsTtsPlaying(active);
  }, []);

  const handleSelectRailChapter = useCallback(
    (chapter: StoryInteractiveChapterId) => {
      const behavior = getScrollBehavior();
      lockProgrammaticScroll(behavior);
      applyChapterTarget(chapter);

      if (window.innerWidth > 960 && window.innerHeight > 680) {
        const el =
          chapterRefs.current[chapter] ?? document.getElementById(CHAPTER_ELEMENT_ID[chapter]);
        if (el) {
          el.scrollIntoView({ behavior, block: "center" });
        }
      }
    },
    [applyChapterTarget, lockProgrammaticScroll],
  );

  const handleSelectStageTarget = useCallback(
    (chapter: StoryInteractiveChapterId, target: StageTarget, scrollToStage = false) => {
      const behavior = getScrollBehavior();
      lockProgrammaticScroll(behavior);
      applyChapterTarget(chapter, target);

      if ((scrollToStage || window.innerWidth <= 960) && stageRef.current) {
        stageRef.current.scrollIntoView({ behavior, block: "start" });
      }
    },
    [applyChapterTarget, lockProgrammaticScroll],
  );

  const handleSelectGame = useCallback(
    (game: GameKey, scrollToStage = false) => {
      setSelectedGame(game);
      handleSelectStageTarget("patches", { mode: "discord", tab: "news" }, scrollToStage);
    },
    [handleSelectStageTarget],
  );

  const handleManualTabChange = useCallback((nextTab: PreviewTab) => {
    stageModeRef.current = "discord";
    setStageMode("discord");
    setPreviewTab(nextTab);
  }, []);

  const handleManualGameChange = useCallback((nextGame: GameKey) => {
    setSelectedGame(nextGame);
    stageModeRef.current = "discord";
    setStageMode("discord");
    setPreviewTab("news");
  }, []);

  const registerChapterRef = useCallback(
    (id: StoryInteractiveChapterId) => (node: HTMLElement | null) => {
      chapterRefs.current[id] = node;
    },
    [],
  );

  useEffect(() => {
    const syncFromHash = () => {
      const mapped = CHAPTER_HASH_MAP[window.location.hash];
      if (!mapped) return;
      isTtsActiveRef.current = false;
      setIsTtsPlaying(false);
      lockProgrammaticScroll(getScrollBehavior());
      applyChapterTarget(mapped);
    };

    const handleStoryAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      const mapped = CHAPTER_HASH_MAP[href];
      if (!mapped) return;
      isTtsActiveRef.current = false;
      setIsTtsPlaying(false);
      lockProgrammaticScroll(getScrollBehavior());
      applyChapterTarget(mapped);
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    document.addEventListener("click", handleStoryAnchorClick, true);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      document.removeEventListener("click", handleStoryAnchorClick, true);
    };
  }, [applyChapterTarget, lockProgrammaticScroll]);

  useEffect(() => {
    let rafId = 0;

    const clearProgrammaticLock = () => {
      programmaticLockUntilRef.current = 0;
    };

    const evaluateScroll = () => {
      rafId = 0;
      // Скролл-синхронизация работает только на десктопе, где сцена закреплена рядом с главами
      if (window.innerWidth <= 960 || window.innerHeight <= 680) return;

      const shell = shellRef.current;
      if (shell && isTtsActiveRef.current) {
        const shellRect = shell.getBoundingClientRect();
        // Если пользователь полностью проскроллил историю вниз — мягко останавливаем TTS размонтированием
        if (shellRect.bottom < 120) {
          isTtsActiveRef.current = false;
          setIsTtsPlaying(false);
          applyChapterTarget("profile");
        }
        return;
      }

      if (Date.now() < programmaticLockUntilRef.current) {
        return;
      }

      const rects: ChapterRect[] = [];
      if (heroRef.current) {
        const r = heroRef.current.getBoundingClientRect();
        rects.push({ id: "hero", top: r.top, bottom: r.bottom });
      }
      for (const id of ["patches", "clash", "tts", "profile"] as const) {
        const node = chapterRefs.current[id];
        if (node) {
          const r = node.getBoundingClientRect();
          rects.push({ id, top: r.top, bottom: r.bottom });
        }
      }

      const nextChapter = resolveActiveChapter(
        rects,
        window.innerHeight,
        window.scrollY,
        prevChapterRef.current,
      );
      if (nextChapter !== prevChapterRef.current) {
        applyChapterTarget(nextChapter);
      }
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(evaluateScroll);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("scrollend", clearProgrammaticLock, { passive: true });
    window.addEventListener("wheel", clearProgrammaticLock, { passive: true });
    window.addEventListener("touchstart", clearProgrammaticLock, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scrollend", clearProgrammaticLock);
      window.removeEventListener("wheel", clearProgrammaticLock);
      window.removeEventListener("touchstart", clearProgrammaticLock);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [applyChapterTarget]);

  return (
    <section className="story-section">
      <div ref={shellRef} className="wrap-wide story-shell">
        <OpeningSection heroRef={heroRef} />

        <MorphStage
          activeChapter={activeChapter}
          stageMode={stageMode}
          morphDir={morphDir}
          hasMorphed={hasMorphed}
          isTtsPlaying={isTtsPlaying}
          onSelectRailChapter={handleSelectRailChapter}
          stageRef={stageRef}
          discordSlot={
            <DiscordPreview
              activeTab={previewTab}
              onTabChange={handleManualTabChange}
              activeGame={selectedGame}
              onGameChange={handleManualGameChange}
              omitAnchorId
            />
          }
          ttsSlot={<TtsVoiceLab onPlayStateChange={handleTtsPlayStateChange} />}
        />

        <StoryChapters
          activeChapter={activeChapter}
          stageMode={stageMode}
          previewTab={previewTab}
          selectedGame={selectedGame}
          onSelectGame={handleSelectGame}
          onSelectStageTarget={handleSelectStageTarget}
          registerChapterRef={registerChapterRef}
        />
      </div>
    </section>
  );
}
