import React from "react";
import type { PublicOverview } from "@/entities/bot";
import { ChangelogSection } from "@/widgets/changelog";
import { CommandsSection } from "@/widgets/commands-section";
import { DiscordPreview } from "@/widgets/discord-preview";
import { FeaturesShowcase } from "@/widgets/features-showcase";
import { SiteFooter } from "@/widgets/footer";
import { SiteHeader } from "@/widgets/header";
import { InstallSection } from "@/widgets/install-section";
import { OpeningSection } from "@/widgets/opening";
import { TtsSection } from "@/widgets/tts-section";

interface HomePageProps {
  overview: PublicOverview;
}

export function HomePage({ overview }: HomePageProps) {
  return (
    <>
      <SiteHeader version={overview.bot.version} />
      <main id="top">
        <OpeningSection
          overview={overview}
          previewSlot={<DiscordPreview initialOverview={overview} />}
        />
        <FeaturesShowcase overview={overview} />
        <TtsSection />
        <CommandsSection />
        <ChangelogSection initialChangelog={overview.changelog} />
        <InstallSection />
      </main>
      <SiteFooter version={overview.bot.version} />
    </>
  );
}
