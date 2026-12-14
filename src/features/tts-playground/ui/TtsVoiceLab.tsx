"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useLocale } from "@/shared/lib/i18n";
import {
  normalizeTtsText,
  resolveEffectiveVoice,
  VOICE_OPTIONS,
  type VoiceKey,
} from "../model/normalize";

export function TtsVoiceLab() {
  const { locale, t } = useLocale();
  const [voice, setVoice] = useState<VoiceKey>(locale === "en" ? "en-female" : "ru-male");
  const [input, setInput] = useState(t.tts.defaultPhrase);

  const normalized = normalizeTtsText(input, t.tts.linkReplacement);
  const effective = resolveEffectiveVoice(voice, normalized, locale, t.tts);

  return (
    <Paper
      className="tts-lab-paper"
      sx={{
        bgcolor: "background.paper",
        borderRadius: "var(--pp-corner)",
        overflow: "hidden",
      }}
    >
      <Box className="tts-wave">
        <img src="/assets/banner.svg" alt={t.tts.waveAlt} />
      </Box>

      <Box sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: "0.78rem", fontWeight: 500, color: "text.secondary", mb: 1 }}>
            {t.tts.baseVoiceLabel}
          </Typography>
          <Box className="voice-grid">
            {VOICE_OPTIONS.map((opt) => {
              const active = voice === opt.key;
              return (
                <Button
                  key={opt.key}
                  variant="text"
                  onClick={() => setVoice(opt.key)}
                  sx={{
                    justifyContent: "flex-start",
                    textAlign: "left",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    borderRadius: "16px",
                    px: 1.6,
                    py: 1.25,
                    bgcolor: active ? "var(--pp-primary-container)" : "var(--pp-surface-low)",
                    color: active ? "var(--pp-on-primary-container)" : "text.primary",
                    "&:hover": {
                      bgcolor: active ? "var(--pp-primary-container)" : "var(--pp-panel-hi)",
                    },
                  }}
                >
                  <Box component="span" sx={{ fontSize: "0.86rem", fontWeight: 600 }}>
                    {locale === "ru" ? opt.titleRu : opt.titleEn}
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      fontSize: "0.73rem",
                      color: active ? "var(--pp-on-primary-container)" : "text.disabled",
                      opacity: active ? 0.85 : 1,
                    }}
                  >
                    {locale === "ru" ? opt.subRu : opt.subEn}
                  </Box>
                </Button>
              );
            })}
          </Box>
        </Box>

        <TextField
          id="ttsTestInput"
          label={t.tts.inputLabel}
          size="small"
          fullWidth
          value={input}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          onChange={(e) => setInput(e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              bgcolor: "var(--pp-surface-low)",
              borderRadius: "14px",
              fontSize: "0.88rem",
              "& fieldset": { borderColor: "var(--pp-line)" },
            },
          }}
        />

        <Box
          sx={{
            p: "14px 16px",
            borderRadius: "16px",
            bgcolor: "var(--pp-surface-low)",
            fontSize: "0.84rem",
            color: "text.secondary",
            lineHeight: 1.55,
            wordBreak: "break-word",
          }}
        >
          <div>
            <strong style={{ color: "var(--pp-ink)", fontWeight: 500 }}>
              {t.tts.resultVoiceLabel}
            </strong>{" "}
            {effective}
          </div>
          <div>
            <strong style={{ color: "var(--pp-ink)", fontWeight: 500 }}>
              {t.tts.resultTextLabel}
            </strong>{" "}
            «{normalized || t.tts.emptyResult}»
          </div>
        </Box>
      </Box>
    </Paper>
  );
}
