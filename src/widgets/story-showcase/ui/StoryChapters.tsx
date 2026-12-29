"use client";

import React from "react";
import { useOverview } from "@/entities/bot";
import { GAME_META } from "@/entities/news";
import { GAME_KEYS, WordReveal, type GameKey } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import type {
  StageMode,
  StageTarget,
  StoryChapterId,
  StoryInteractiveChapterId,
  StoryPreviewTab,
} from "../model/story";

interface StoryChaptersProps {
  activeChapter: StoryChapterId;
  stageMode: StageMode;
  previewTab: StoryPreviewTab;
  selectedGame: GameKey;
  onSelectGame: (game: GameKey, scrollToStage?: boolean) => void;
  onSelectStageTarget: (
    chapter: StoryInteractiveChapterId,
    target: StageTarget,
    scrollToStage?: boolean,
  ) => void;
  registerChapterRef: (id: StoryInteractiveChapterId) => (node: HTMLElement | null) => void;
}

export function StoryChapters({
  activeChapter,
  stageMode,
  previewTab,
  selectedGame,
  onSelectGame,
  onSelectStageTarget,
  registerChapterRef,
}: StoryChaptersProps) {
  const { t } = useLocale();
  const { overview } = useOverview();
  const nextCupTitle = overview.clash[0]?.cup_title ?? t.story.chapters.clash.defaultCup;

  return (
    <div className="story-chapters">
      <article
        id="features"
        ref={registerChapterRef("patches")}
        className="story-chapter"
        data-active={activeChapter === "patches" ? "true" : "false"}
      >
        <div className="section-kicker">{t.story.chapters.patches.kicker}</div>
        <WordReveal as="h2" text={t.story.chapters.patches.heading} />
        <p className="story-chapter-copy">{t.story.chapters.patches.copy}</p>

        <div className="story-chapter-actions" role="group" aria-label={t.preview.gamesRailAria}>
          {GAME_KEYS.map((g) => {
            const pressed = stageMode === "discord" && previewTab === "news" && selectedGame === g;
            return (
              <button
                key={g}
                type="button"
                className="story-chapter-pill pp-pressable"
                aria-pressed={pressed}
                onClick={() => onSelectGame(g, false)}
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

        <p className="muted-line">{t.story.chapters.patches.muted}</p>

        <button
          type="button"
          className="story-mobile-jump"
          onClick={() => onSelectStageTarget("patches", { mode: "discord", tab: "news" }, true)}
        >
          {t.story.jumpToStage}
        </button>
      </article>

      <article
        id="clash"
        ref={registerChapterRef("clash")}
        className="story-chapter"
        data-active={activeChapter === "clash" ? "true" : "false"}
      >
        <div className="section-kicker">{t.story.chapters.clash.kicker}</div>
        <WordReveal as="h2" text={t.story.chapters.clash.heading} />
        <p className="story-chapter-copy">{t.story.chapters.clash.copy}</p>

        <div className="story-cup-badge">
          <span className="story-cup-dot" aria-hidden="true" />
          <span>{nextCupTitle}</span>
        </div>

        <div className="story-chapter-actions">
          <button
            type="button"
            className="story-chapter-pill pp-pressable"
            aria-pressed={stageMode === "discord" && previewTab === "lfg"}
            onClick={() => onSelectStageTarget("clash", { mode: "discord", tab: "lfg" }, false)}
          >
            {t.story.chapters.clash.lfgBtn}
          </button>
          <button
            type="button"
            className="story-chapter-pill pp-pressable"
            aria-pressed={stageMode === "discord" && previewTab === "clash"}
            onClick={() => onSelectStageTarget("clash", { mode: "discord", tab: "clash" }, false)}
          >
            {t.story.chapters.clash.scheduleBtn}
          </button>
        </div>

        <button
          type="button"
          className="story-mobile-jump"
          onClick={() => onSelectStageTarget("clash", { mode: "discord", tab: "lfg" }, true)}
        >
          {t.story.jumpToStage}
        </button>
      </article>

      <article
        id="tts"
        ref={registerChapterRef("tts")}
        className="story-chapter"
        data-active={activeChapter === "tts" ? "true" : "false"}
      >
        <div className="section-kicker">{t.story.chapters.tts.kicker}</div>
        <WordReveal as="h2" text={t.story.chapters.tts.heading} />
        <p className="story-chapter-copy">{t.story.chapters.tts.copy}</p>

        <ol className="story-tts-steps">
          {t.tts.steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>

        <button
          type="button"
          className="story-mobile-jump"
          onClick={() => onSelectStageTarget("tts", { mode: "tts" }, true)}
        >
          {t.story.jumpToStage}
        </button>
      </article>

      <article
        id="profile"
        ref={registerChapterRef("profile")}
        className="story-chapter"
        data-active={activeChapter === "profile" ? "true" : "false"}
      >
        <div className="section-kicker">{t.story.chapters.profile.kicker}</div>
        <WordReveal as="h2" text={t.story.chapters.profile.heading} />
        <p className="story-chapter-copy">{t.story.chapters.profile.copy}</p>

        <div className="story-chapter-actions">
          <button
            type="button"
            className="story-chapter-pill pp-pressable"
            aria-pressed={stageMode === "discord" && previewTab === "profile"}
            onClick={() =>
              onSelectStageTarget("profile", { mode: "discord", tab: "profile" }, false)
            }
          >
            {t.story.chapters.profile.profileBtn}
          </button>
          <button
            type="button"
            className="story-chapter-pill pp-pressable"
            aria-pressed={stageMode === "discord" && previewTab === "status"}
            onClick={() =>
              onSelectStageTarget("profile", { mode: "discord", tab: "status" }, false)
            }
          >
            {t.story.chapters.profile.statusBtn}
          </button>
          <button
            type="button"
            className="story-chapter-pill pp-pressable"
            aria-pressed={stageMode === "discord" && previewTab === "rotation"}
            onClick={() =>
              onSelectStageTarget("profile", { mode: "discord", tab: "rotation" }, false)
            }
          >
            {t.story.chapters.profile.rotationBtn}
          </button>
        </div>

        <button
          type="button"
          className="story-mobile-jump"
          onClick={() => onSelectStageTarget("profile", { mode: "discord", tab: "profile" }, true)}
        >
          {t.story.jumpToStage}
        </button>
      </article>
    </div>
  );
}
