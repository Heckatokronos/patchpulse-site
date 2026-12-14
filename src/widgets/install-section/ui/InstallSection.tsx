"use client";

import React from "react";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { CopyInviteButton } from "@/features/invite-copy";
import { DISCORD_INVITE_URL } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

export function InstallSection() {
  const { t } = useLocale();

  return (
    <section id="install" className="band">
      <div className="wrap">
        <Paper
          className="install-panel"
          sx={{
            bgcolor: "background.paper",
            border: "1px solid var(--pp-line)",
            borderRadius: "var(--pp-corner)",
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "clamp(1.35rem, 2.2vw, 1.7rem)",
                fontWeight: 600,
                letterSpacing: "-0.025em",
                marginBottom: 8,
              }}
            >
              {t.install.heading}
            </h2>
            <p style={{ fontSize: "0.92rem", color: "var(--pp-ink-soft)" }}>{t.install.sub}</p>
            <ol className="install-steps">
              <li>
                <span className="install-num">01</span>
                <span>{t.install.step1}</span>
              </li>
              <li>
                <span className="install-num">02</span>
                <span>
                  {t.install.step2Before}
                  <strong>/setup</strong>
                  {t.install.step2After}
                </span>
              </li>
              <li>
                <span className="install-num">03</span>
                <span>{t.install.step3}</span>
              </li>
            </ol>
          </div>

          <Paper
            className="invite-card"
            sx={{
              bgcolor: "var(--pp-chat-bg)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "10px",
              color: "#edf0f5",
            }}
          >
            <div className="invite-head">
              <div className="invite-avatar">
                <img src="/assets/logo.svg" alt="PatchPulse" />
              </div>
              <div>
                <div className="invite-name">
                  <strong>Patch Pulse</strong>
                  <span className="bot-badge">{t.common.botBadge}</span>
                </div>
                <div className="invite-sub">{t.install.authSub}</div>
              </div>
            </div>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.07)" }} />

            <ul className="invite-perms" style={{ borderTop: "none", paddingTop: 0 }}>
              <li>
                <span className="perm-ok">✓</span> {t.install.perm1}
              </li>
              <li>
                <span className="perm-ok">✓</span> {t.install.perm2}
              </li>
              <li>
                <span className="perm-ok">✓</span> {t.install.perm3}
              </li>
            </ul>

            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
              <Button
                variant="contained"
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  bgcolor: "var(--pp-discord)",
                  color: "#ffffff",
                  flex: "1 1 auto",
                  px: 2,
                  py: 1,
                  fontSize: "0.86rem",
                  "&:hover": { bgcolor: "#4752c4" },
                }}
              >
                {t.install.addBtn}
              </Button>
              <CopyInviteButton />
            </Stack>
          </Paper>
        </Paper>
      </div>
    </section>
  );
}
