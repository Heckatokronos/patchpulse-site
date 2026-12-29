"use client";

import React, { useCallback, useRef, useState } from "react";
import { DiscordPreview, type PreviewTab } from "@/widgets/discord-preview";
import { FeaturesShowcase } from "@/widgets/features-showcase";
import { OpeningSection } from "@/widgets/opening";

/**
 * Координирует переключение вкладок превью и скролл к нему между OpeningSection и FeaturesShowcase
 * на уровне слоя views без глобальных window-событий и завязки на DOM-идентификаторы.
 */
export function HomeInteractive() {
  const [previewTab, setPreviewTab] = useState<PreviewTab>("news");
  const previewRef = useRef<HTMLDivElement | null>(null);

  const jumpToPreviewTab = useCallback((nextTab: PreviewTab) => {
    setPreviewTab(nextTab);
    if (previewRef.current) {
      previewRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleOpenFullLfg = useCallback(() => {
    jumpToPreviewTab("lfg");
  }, [jumpToPreviewTab]);

  const handleOpenProfile = useCallback(() => {
    jumpToPreviewTab("profile");
  }, [jumpToPreviewTab]);

  return (
    <>
      <OpeningSection
        previewSlot={
          <DiscordPreview
            activeTab={previewTab}
            onTabChange={setPreviewTab}
            containerRef={previewRef}
          />
        }
      />
      <FeaturesShowcase onOpenFullLfg={handleOpenFullLfg} onOpenProfile={handleOpenProfile} />
    </>
  );
}
