export type StoryChapterId = "hero" | "patches" | "clash" | "tts" | "profile";
export type StoryInteractiveChapterId = Exclude<StoryChapterId, "hero">;
export type StageMode = "discord" | "tts";
export type StoryPreviewTab = "news" | "profile" | "lfg" | "status" | "rotation" | "clash";

export const STORY_CHAPTER_ORDER: readonly StoryChapterId[] = [
  "hero",
  "patches",
  "clash",
  "tts",
  "profile",
];

export const STORY_RAIL_CHAPTERS: readonly StoryInteractiveChapterId[] = [
  "patches",
  "clash",
  "tts",
  "profile",
];

export interface ChapterRect {
  id: StoryChapterId;
  top: number;
  bottom: number;
}

export interface StageTarget {
  mode: StageMode;
  tab?: StoryPreviewTab;
}

export function chapterToStageTarget(chapter: StoryChapterId): StageTarget {
  switch (chapter) {
    case "hero":
    case "patches":
      return { mode: "discord", tab: "news" };
    case "clash":
      return { mode: "discord", tab: "lfg" };
    case "tts":
      return { mode: "tts" };
    case "profile":
      return { mode: "discord", tab: "profile" };
  }
}

export function resolveRailChapter(
  stageMode: StageMode,
  previewTab: StoryPreviewTab,
  activeChapter: StoryChapterId,
): StoryInteractiveChapterId {
  if (stageMode === "tts") {
    return "tts";
  }
  switch (previewTab) {
    case "news":
      return "patches";
    case "lfg":
    case "clash":
      return "clash";
    case "profile":
      return "profile";
    case "status":
    case "rotation":
      return activeChapter === "hero" || activeChapter === "tts" ? "patches" : activeChapter;
  }
}

/**
 * Определяет активную главу сторителлинга по координатам блоков относительно viewport.
 * Чистая функция для модульного тестирования и предсказуемого scroll-sync без дрожания.
 */
export function resolveActiveChapter(
  entries: readonly ChapterRect[],
  viewportHeight: number,
  scrollY: number,
  fallback: StoryChapterId = "hero",
): StoryChapterId {
  if (entries.length === 0 || viewportHeight <= 0) {
    return fallback;
  }
  if (scrollY < 140) {
    return "hero";
  }

  const focalY = viewportHeight * 0.42;

  // 1. Если какой-то блок прямо перекрывает фокусную линию — он однозначный победитель
  for (const entry of entries) {
    if (entry.top <= focalY && entry.bottom >= focalY) {
      return entry.id;
    }
  }

  // 2. Иначе выбираем ближайший по центру среди пересекающих viewport
  let bestId: StoryChapterId | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const entry of entries) {
    if (entry.bottom <= 0 || entry.top >= viewportHeight) {
      continue;
    }
    const center = (entry.top + entry.bottom) / 2;
    const dist = Math.abs(center - focalY);
    if (dist < bestDist) {
      bestDist = dist;
      bestId = entry.id;
    }
  }
  if (bestId) {
    return bestId;
  }

  // 3. Если проскроллили ниже всей истории — остаёмся на последней пройденной главе
  const passed = entries.filter((entry) => entry.bottom <= 0);
  const lastPassed = passed[passed.length - 1];
  return lastPassed ? lastPassed.id : fallback;
}
