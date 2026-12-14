"use client";

import React, { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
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
  const [playState, setPlayState] = useState<"idle" | "loading" | "playing">("idle");
  const [playingKey, setPlayingKey] = useState<VoiceKey | null>(null);
  const [playError, setPlayError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const normalized = normalizeTtsText(input, t.tts.linkReplacement);
  const { effectiveKey, label: effectiveLabel } = resolveEffectiveVoice(
    voice,
    input,
    locale,
    t.tts,
  );
  const selectedOption = VOICE_OPTIONS.find((o) => o.key === voice);
  const selectedName = selectedOption
    ? locale === "ru"
      ? selectedOption.titleRu
      : selectedOption.titleEn
    : voice;

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayState("idle");
    setPlayingKey(null);
  }

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  async function playVoiceSample(targetKey: VoiceKey) {
    if (playState !== "idle" && playingKey === targetKey) {
      stopAudio();
      return;
    }
    if (playState !== "idle") {
      stopAudio();
    }
    setPlayError(null);
    setPlayingKey(targetKey);
    setPlayState("loading");

    try {
      const audio = new Audio(`/api/tts-sample?voice=${targetKey}`);
      audioRef.current = audio;

      audio.addEventListener("ended", () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayState("idle");
          setPlayingKey(null);
        }
      });

      audio.addEventListener("error", () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayState("idle");
          setPlayingKey(null);
          setPlayError(t.tts.sampleUnavailable);
        }
      });

      await audio.play();
      if (audioRef.current === audio) {
        setPlayState("playing");
      }
    } catch {
      stopAudio();
      setPlayError(t.tts.sampleUnavailable);
    }
  }

  function handleSelectVoice(next: VoiceKey) {
    if (playState !== "idle") stopAudio();
    setPlayError(null);
    setVoice(next);
  }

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
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", mb: 1.25 }}
          >
            <Typography sx={{ fontSize: "0.78rem", fontWeight: 500, color: "text.secondary" }}>
              {t.tts.baseVoiceLabel}
            </Typography>
            <Button
              size="small"
              variant="contained"
              onClick={() => playVoiceSample(voice)}
              disabled={playState === "loading"}
              sx={{
                bgcolor:
                  playState === "playing"
                    ? "var(--pp-primary-container)"
                    : "var(--pp-cta-bg)",
                color:
                  playState === "playing"
                    ? "var(--pp-on-primary-container)"
                    : "var(--pp-cta-fg)",
                px: 1.75,
                py: 0.45,
                fontSize: "0.76rem",
                "&:hover": {
                  bgcolor:
                    playState === "playing"
                      ? "var(--pp-primary-container)"
                      : "var(--pp-cta-hover)",
                },
              }}
            >
              {playState === "loading" && playingKey === voice
                ? t.tts.loadingSample
                : playState === "playing" && playingKey === voice
                  ? `⏹ ${t.tts.stopSample}`
                  : `▶ ${t.tts.playSample} (${selectedName})`}
            </Button>
          </Stack>

          <Box className="voice-grid">
            {VOICE_OPTIONS.map((opt) => {
              const active = voice === opt.key;
              return (
                <Button
                  key={opt.key}
                  variant="text"
                  onClick={() => handleSelectVoice(opt.key)}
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
          {playError && (
            <Typography sx={{ fontSize: "0.74rem", color: "var(--pp-err)", mt: 0.85 }}>
              {playError}
            </Typography>
          )}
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
            {effectiveLabel}
            {effectiveKey !== voice && (
              <Button
                size="small"
                variant="text"
                onClick={() => playVoiceSample(effectiveKey)}
                disabled={playState === "loading"}
                sx={{
                  ml: 1,
                  p: "1px 8px",
                  minWidth: "auto",
                  fontSize: "0.72rem",
                  color: "primary.main",
                }}
              >
                {playState === "playing" && playingKey === effectiveKey ? "⏹" : "▶"}
              </Button>
            )}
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
