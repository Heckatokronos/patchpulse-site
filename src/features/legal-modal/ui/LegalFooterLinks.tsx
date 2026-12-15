"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { DISCORD_INVITE_URL } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

const LazyModal = dynamic(
  () => import("@/shared/ui/Modal").then((mod) => mod.Modal),
  { ssr: false },
);

const linkSx = {
  p: 0,
  minWidth: "auto",
  fontSize: "0.84rem",
  color: "text.secondary",
  "&:hover": { color: "text.primary", bgcolor: "transparent" },
};

export function LegalFooterLinks() {
  const { t } = useLocale();
  const [modal, setModal] = useState<"terms" | "privacy" | null>(null);

  return (
    <>
      <Stack direction="row" spacing={2.25} useFlexGap sx={{ flexWrap: "wrap" }}>
        <Button
          variant="text"
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          sx={linkSx}
        >
          {t.footer.addDiscord}
        </Button>
        <Button variant="text" onClick={() => setModal("terms")} sx={linkSx}>
          {t.footer.terms}
        </Button>
        <Button variant="text" onClick={() => setModal("privacy")} sx={linkSx}>
          {t.footer.privacy}
        </Button>
      </Stack>

      {modal && (
        <LazyModal
          title={modal === "terms" ? t.footer.termsTitle : t.footer.privacyTitle}
          onClose={() => setModal(null)}
        >
          {(modal === "terms" ? t.footer.termsParagraphs : t.footer.privacyParagraphs).map(
            (item, idx) => (
              <p key={idx}>
                <strong>{item.strong}</strong> {item.text}
              </p>
            ),
          )}
        </LazyModal>
      )}
    </>
  );
}
