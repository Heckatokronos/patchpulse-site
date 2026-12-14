"use client";

import React, { useState } from "react";
import {
  normalizeTtsText,
  resolveEffectiveVoice,
  VOICE_OPTIONS,
  type VoiceKey,
} from "../model/normalize";

export function TtsVoiceLab() {
  const [voice, setVoice] = useState<VoiceKey>("ru-male");
  const [input, setInput] = useState("Good game <@123456> <:pepe_happy:99> https://example.com");

  const normalized = normalizeTtsText(input);
  const effective = resolveEffectiveVoice(voice, normalized);

  return (
    <div className="tts-lab">
      <div className="tts-wave">
        <img src="/assets/banner.svg" alt="Звуковая волна" />
      </div>
      <div className="tts-lab-body">
        <div>
          <span className="lab-label">Базовый голос (/voice)</span>
          <div className="voice-grid">
            {VOICE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`voice-btn ${voice === opt.key ? "active" : ""}`}
                onClick={() => setVoice(opt.key)}
              >
                <strong>{opt.title}</strong>
                <span>{opt.sub}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="ttsTestInput" className="lab-label">
            Проверь свою фразу
          </label>
          <input
            id="ttsTestInput"
            className="voice-input"
            type="text"
            maxLength={500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>

        <div className="voice-result">
          <div>
            <strong>Голос:</strong> {effective}
          </div>
          <div>
            <strong>Озвучит:</strong> «{normalized || "(пусто)"}»
          </div>
        </div>
      </div>
    </div>
  );
}
