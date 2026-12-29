"use client";

import React from "react";
import { CheckIcon, CopyIcon, TerminalIcon, useClipboardCopy } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

const SETUP_COMMAND = "/setup";

export function SetupCopyChip() {
  const { t } = useLocale();
  const { status, copy } = useClipboardCopy(1800);
  const copied = status === "copied";
  const copyFailed = status === "error";

  return (
    <div className="setup-chip-wrap">
      <button
        type="button"
        className="setup-chip pp-pressable"
        data-copied={copied ? "true" : "false"}
        onClick={() => void copy(SETUP_COMMAND)}
        aria-label={t.opening.setupChipCopyAria}
        title={copied ? t.opening.setupChipCopied : t.opening.setupChipCopyAria}
      >
        <span className="setup-chip-prefix">
          <TerminalIcon size={14} />
        </span>
        <span className="setup-chip-cmd">{SETUP_COMMAND}</span>
        <span className="setup-chip-hint">{t.opening.setupChipHint}</span>
        <span
          className="pp-copy-stack setup-chip-icon"
          data-copied={copied ? "true" : "false"}
          aria-hidden="true"
        >
          <span data-face="idle">
            <CopyIcon size={14} />
          </span>
          <span data-face="copied">
            <CheckIcon size={14} />
          </span>
        </span>
      </button>

      <span role="status" aria-live="polite" className="sr-only">
        {copied ? t.opening.setupChipCopied : ""}
      </span>

      {copyFailed && (
        <div style={{ marginTop: 8 }} data-allow-copy="true">
          <input
            type="text"
            readOnly
            value={SETUP_COMMAND}
            onFocus={(e) => e.currentTarget.select()}
            aria-label={t.opening.setupChipCopyAria}
            style={{
              width: 160,
              padding: "4px 8px",
              borderRadius: 6,
              border: "1px solid var(--pp-line-hi)",
              background: "var(--pp-surface-low)",
              color: "var(--pp-ink)",
              fontFamily: "var(--pp-font-mono), monospace",
              fontSize: "0.78rem",
            }}
          />
        </div>
      )}
    </div>
  );
}
