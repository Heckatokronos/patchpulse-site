"use client";

import React from "react";
import { useOverview } from "@/entities/bot";
import { LegalFooterLinks } from "@/features/legal-modal";

export function SiteFooter() {
  const { overview } = useOverview();

  return (
    <footer>
      <div className="wrap">
        <div className="footer-top">
          <div>
            <strong>PatchPulse</strong> · {overview.bot.version}
          </div>
          <LegalFooterLinks />
        </div>
        <div className="legal">
          <p>
            PatchPulse Bot isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or
            opinions of Riot Games or anyone officially involved in producing or managing Riot Games
            properties. Riot Games, League of Legends, VALORANT, and all associated properties are
            trademarks or registered trademarks of Riot Games, Inc.
          </p>
          <p>
            Steam, Deadlock, Counter-Strike 2, and Dota 2 are trademarks or registered trademarks of
            Valve Corporation. Overwatch 2 is a trademark of Blizzard Entertainment, Inc. PatchPulse
            Bot is an independent community project and is not affiliated with Valve Corporation,
            Blizzard Entertainment, or Discord Inc.
          </p>
        </div>
      </div>
    </footer>
  );
}
