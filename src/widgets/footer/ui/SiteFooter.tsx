import React from "react";
import { LegalFooterLinks } from "@/features/legal-modal";

interface SiteFooterProps {
  version: string;
}

export function SiteFooter({ version }: SiteFooterProps) {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-top">
          <div>
            <strong>PatchPulse</strong> · {version}
          </div>
          <LegalFooterLinks />
        </div>
        <div className="legal">
          <p>
            PatchPulse Bot isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or
            opinions of Riot Games or anyone officially involved in producing or managing Riot Games
            properties. Riot Games, and all associated properties are trademarks or registered
            trademarks of Riot Games, Inc.
          </p>
          <p>
            Steam, Deadlock, and Counter-Strike 2 are trademarks or registered trademarks of Valve
            Corporation. PatchPulse Bot is an independent community project and is not affiliated
            with Valve Corporation or Discord Inc.
          </p>
        </div>
      </div>
    </footer>
  );
}
