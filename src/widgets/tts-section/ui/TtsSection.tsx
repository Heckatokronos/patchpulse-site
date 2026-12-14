"use client";

import React from "react";
import { TtsVoiceLab } from "@/features/tts-playground";
import { useLocale } from "@/shared/lib/i18n";

export function TtsSection() {
  const { t } = useLocale();

  return (
    <section id="tts" className="band">
      <div className="wrap">
        <div className="band-head">
          <div>
            <h2>{t.tts.heading}</h2>
            <p>{t.tts.sub}</p>
          </div>
        </div>

        <div className="tts-layout">
          <ol className="tts-steps">
            {t.tts.steps.map((step) => (
              <li key={step.title}>
                <h4>{step.title}</h4>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>

          <TtsVoiceLab />
        </div>
      </div>
    </section>
  );
}
