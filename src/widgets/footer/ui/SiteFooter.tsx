"use client";

import React from "react";
import { useOverview } from "@/entities/bot";
import { LegalFooterLinks } from "@/features/legal-modal";
import { PlusIcon } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

export function SiteFooter() {
  const { overview } = useOverview();
  const { t } = useLocale();

  return (
    <footer>
      <div className="wrap-wide">
        <div className="footer-top">
          <div>
            <strong>PatchPulse</strong> · {overview.bot.version}
          </div>
          <LegalFooterLinks />
        </div>
        <details className="legal-details">
          <summary>
            <span className="legal-details-plus" aria-hidden="true">
              <PlusIcon size={12} />
            </span>
            <span>{t.footer.legalToggle}</span>
          </summary>
          <div className="legal">
            <p>
              PatchPulse Bot isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or
              opinions of Riot Games or anyone officially involved in producing or managing Riot
              Games properties. Riot Games, League of Legends, VALORANT, and all associated
              properties are trademarks or registered trademarks of Riot Games, Inc.
            </p>
            <p>
              Steam, Deadlock, Counter-Strike 2, and Dota 2 are trademarks or registered trademarks
              of Valve Corporation. Overwatch 2 is a trademark of Blizzard Entertainment, Inc.
              PatchPulse Bot is an independent community project and is not affiliated with Valve
              Corporation, Blizzard Entertainment, or Discord Inc.
            </p>
          </div>
        </details>
      </div>
    </footer>
  );
}
