import React from "react";
import { OverviewProvider, type PublicOverview } from "@/entities/bot";
import { ClashLfgProvider } from "@/features/clash-lfg";
import { ChangelogSection } from "@/widgets/changelog";
import { CommandsSection } from "@/widgets/commands-section";
import { SiteFooter } from "@/widgets/footer";
import { SiteHeader } from "@/widgets/header";
import { InstallSection } from "@/widgets/install-section";
import { TtsSection } from "@/widgets/tts-section";
import { HomeInteractive } from "./HomeInteractive";

interface HomePageProps {
  overview: PublicOverview;
}

export function HomePage({ overview }: HomePageProps) {
  return (
    <OverviewProvider initialOverview={overview}>
      <ClashLfgProvider>
        <SiteHeader />
        <main id="top">
          <HomeInteractive />
          <TtsSection />
          <CommandsSection />
          <ChangelogSection />
          <InstallSection />
        </main>
        <SiteFooter />
      </ClashLfgProvider>
    </OverviewProvider>
  );
}
