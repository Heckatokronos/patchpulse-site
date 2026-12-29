"use client";

import React from "react";
import { useOverview } from "@/entities/bot";
import { WordReveal } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import type { StageTarget, StoryChapterId, StoryInteractiveChapterId } from "../model/story";

interface StoryChaptersProps {
  activeChapter: StoryChapterId;
  onSelectStageTarget: (
    chapter: StoryInteractiveChapterId,
    target: StageTarget,
    scrollToStage?: boolean,
  ) => void;
  registerChapterRef: (id: StoryInteractiveChapterId) => (node: HTMLElement | null) => void;
}

export function StoryChapters({
  activeChapter,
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
