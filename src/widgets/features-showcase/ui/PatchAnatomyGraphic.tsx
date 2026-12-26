"use client";

import React from "react";
import { useLocale } from "@/shared/lib/i18n";

export function PatchAnatomyGraphic() {
  const { t } = useLocale();

  return (
    <div className="patch-anatomy" role="img" aria-label={t.features.anatomyAria}>
      <div className="patch-anatomy-top">
        <span className="patch-anatomy-pill">
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "var(--pp-lol)",
              display: "inline-block",
            }}
            aria-hidden="true"
          />
          {t.features.anatomyPatchPill}
        </span>
        <span className="patch-anatomy-thread"># {t.features.anatomyThreadBadge}</span>
      </div>

      <div className="patch-anatomy-block" aria-hidden="true">
        <span className="patch-anatomy-label">{t.features.anatomySectionOne}</span>
        <div className="patch-anatomy-bars">
          <span className="patch-anatomy-bar is-accent" style={{ width: "44%" }} />
          <span className="patch-anatomy-bar" style={{ width: "86%" }} />
          <span className="patch-anatomy-bar" style={{ width: "70%" }} />
        </div>
      </div>

      <div className="patch-anatomy-block" aria-hidden="true">
        <span className="patch-anatomy-label">{t.features.anatomySectionTwo}</span>
        <div className="patch-anatomy-bars">
          <span className="patch-anatomy-bar" style={{ width: "78%" }} />
          <span className="patch-anatomy-bar" style={{ width: "56%" }} />
        </div>
      </div>

      <div className="patch-anatomy-foot" aria-hidden="true">
        <span className="patch-anatomy-btn">{t.features.anatomyReadMore}</span>
      </div>
    </div>
  );
}
