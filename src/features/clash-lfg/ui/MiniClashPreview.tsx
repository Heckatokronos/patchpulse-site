"use client";

import React, { useState } from "react";

export function MiniClashPreview({ cupTitle }: { cupTitle: string }) {
  const [midTaken, setMidTaken] = useState(false);

  function jumpToLfg() {
    window.dispatchEvent(new CustomEvent("pp:switch-preview-tab", { detail: "lfg" }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mini-clash-preview" aria-label="Мини-превью карточки Clash в Discord">
      <div className="mini-clash-top">
        <div className="mini-clash-event">
          <span>🏆 {cupTitle}</span>
        </div>
        <span className="mini-clash-meta">🔊 Clash-Voice · Автособытие</span>
      </div>
      <div className="mini-clash-rows">
        <div className="mini-clash-row">
          <span>
            <strong>🛡️ Top</strong> · <span className="dc-mention">@AevaStyleLol</span>
          </span>
          <span className="dc-btn ok" style={{ pointerEvents: "none" }}>
            Занято
          </span>
        </div>
        <div className="mini-clash-row">
          <span>
            <strong>⚡ Mid</strong> ·{" "}
            {midTaken ? (
              <span className="dc-mention">@Ты</span>
            ) : (
              <em style={{ color: "#949ba4" }}>свободно</em>
            )}
          </span>
          <button
            type="button"
            className={`dc-btn ${midTaken ? "ok" : ""}`}
            onClick={() => setMidTaken((v) => !v)}
          >
            {midTaken ? "Освободить" : "Занять"}
          </button>
        </div>
        <div className="mini-clash-row">
          <span>
            <strong>🏹 Bot</strong> · <span className="dc-mention">@JinxEnjoyer</span>
          </span>
          <span className="dc-btn ok" style={{ pointerEvents: "none" }}>
            Занято
          </span>
        </div>
      </div>
      <div className="mini-clash-foot">
        <span>Собрано {midTaken ? 4 : 3}/5 · Напоминание перед стартом</span>
        <button type="button" className="mini-clash-jump" onClick={jumpToLfg}>
          Открыть полную карточку ↑
        </button>
      </div>
    </div>
  );
}
