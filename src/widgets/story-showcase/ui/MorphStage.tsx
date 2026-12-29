"use client";

import React from "react";
import { useLocale } from "@/shared/lib/i18n";
import {
  STORY_RAIL_CHAPTERS,
  type StageMode,
  type StoryChapterId,
  type StoryInteractiveChapterId,
} from "../model/story";

interface MorphStageProps {
  activeChapter: StoryChapterId;
  stageMode: StageMode;
  morphDir: 1 | -1;
  hasMorphed: boolean;
  isTtsPlaying: boolean;
  onSelectRailChapter: (chapter: StoryInteractiveChapterId) => void;
  stageRef?: React.Ref<HTMLDivElement>;
  discordSlot: React.ReactNode;
  ttsSlot: React.ReactNode;
}

export function MorphStage({
  activeChapter,
  stageMode,
  morphDir,
  hasMorphed,
  isTtsPlaying,
  onSelectRailChapter,
  stageRef,
  discordSlot,
  ttsSlot,
}: MorphStageProps) {
  const { t } = useLocale();
  const activeRail: StoryInteractiveChapterId =
    stageMode === "tts" ? "tts" : activeChapter === "hero" ? "patches" : activeChapter;

  return (
    <div
      ref={stageRef}
      id="live-preview"
      role="region"
      className="story-stage-col"
      aria-label={t.story.stageAria}
    >
      <div className="stage-rail" role="group" aria-label={t.story.railAria}>
        {STORY_RAIL_CHAPTERS.map((chapter) => (
          <button
            key={chapter}
            type="button"
            className="stage-rail-btn pp-pressable"
            aria-pressed={activeRail === chapter}
            onClick={() => onSelectRailChapter(chapter)}
          >
            {t.story.railLabels[chapter]}
          </button>
        ))}
      </div>

      <div
        className="morph-frame"
        data-chapter={activeRail}
        data-mode={stageMode}
        data-tts-playing={isTtsPlaying && stageMode === "tts" ? "true" : "false"}
      >
        <div className="morph-halo" aria-hidden="true" />
        <div
          key={stageMode}
          className={hasMorphed ? "morph-surface is-animating" : "morph-surface"}
          style={hasMorphed ? ({ "--morph-dir": morphDir } as React.CSSProperties) : undefined}
        >
          {stageMode === "tts" ? ttsSlot : discordSlot}
        </div>
      </div>
    </div>
  );
}
