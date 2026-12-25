"use client";

import React, { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { VOICE_OPTIONS, type VoiceKey } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

export function TtsVoiceLab() {
  const { locale, t } = useLocale();
  const [voice, setVoice] = useState<VoiceKey>(locale === "en" ? "en-female" : "ru-male");
  const userPickedVoiceRef = useRef(false);
  const [playState, setPlayState] = useState<"idle" | "loading" | "playing">("idle");
  const [playingKey, setPlayingKey] = useState<VoiceKey | null>(null);
  const [hasPlayError, setHasPlayError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playSeqRef = useRef(0);

  useEffect(() => {
    if (!userPickedVoiceRef.current) {
      setVoice(locale === "en" ? "en-female" : "ru-male");
    }
  }, [locale]);

  const selectedOption = VOICE_OPTIONS.find((o) => o.key === voice) ?? VOICE_OPTIONS[0];
  const selectedName = selectedOption
    ? locale === "ru"
      ? selectedOption.titleRu
      : selectedOption.titleEn
    : voice;

  function stopAudio() {
    playSeqRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
      audioRef.current = null;
    }
    setPlayState("idle");
    setPlayingKey(null);
  }

  useEffect(() => {
    return () => {
      playSeqRef.current += 1;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute("src");
        audioRef.current.load();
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
    const seq = ++playSeqRef.current;
    setHasPlayError(false);
    setPlayingKey(targetKey);
    setPlayState("loading");

    const audio = new Audio(`/api/tts-sample?voice=${targetKey}`);
    audioRef.current = audio;

    audio.addEventListener("ended", () => {
      if (audioRef.current === audio && playSeqRef.current === seq) {
        audioRef.current = null;
        setPlayState("idle");
        setPlayingKey(null);
      }
    });

    audio.addEventListener("error", () => {
      if (audioRef.current === audio && playSeqRef.current === seq) {
        audioRef.current = null;
        setPlayState("idle");
        setPlayingKey(null);
        setHasPlayError(true);
      }
    });

    try {
      await audio.play();
      if (audioRef.current === audio && playSeqRef.current === seq) {
        setPlayState("playing");
      }
    } catch (err) {
      // Отмена старого воспроизведения при переключении голоса не считается ошибкой нового голоса
      if (audioRef.current !== audio || playSeqRef.current !== seq) {
        return;
      }
      if (err instanceof DOMException && err.name === "AbortError") {
        stopAudio();
        return;
      }
      stopAudio();
      setHasPlayError(true);
    }
  }

  function handleSelectVoice(next: VoiceKey) {
    userPickedVoiceRef.current = true;
    if (playState !== "idle") stopAudio();
    setHasPlayError(false);
    setVoice(next);
  }

  return (
    <Paper
      className="tts-lab-paper"
      sx={{
        bgcolor: "var(--pp-panel)",
        borderRadius: "var(--pp-corner)",
        overflow: "hidden",
      }}
    >
      <Box className="tts-wave">
        <img
          src="/assets/banner.svg"
          alt={t.tts.waveAlt}
          width={1200}
          height={420}
          loading="lazy"
          decoding="async"
        />
      </Box>

      <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.25 }}>
        <Box>
          <Typography
            sx={{ fontSize: "0.8rem", fontWeight: 500, color: "text.secondary", mb: 1.25 }}
          >
            {t.tts.baseVoiceLabel}
          </Typography>

          <Box className="voice-grid">
            {VOICE_OPTIONS.map((opt) => {
              const active = voice === opt.key;
              return (
                <Button
                  key={opt.key}
                  variant="text"
                  aria-pressed={active}
                  onClick={() => handleSelectVoice(opt.key)}
                  sx={{
                    justifyContent: "flex-start",
                    textAlign: "left",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    borderRadius: "16px",
                    px: 1.75,
                    py: 1.35,
                    bgcolor: active ? "var(--pp-primary-container)" : "var(--pp-surface-low)",
                    color: active ? "var(--pp-on-primary-container)" : "text.primary",
                    "&:hover": {
                      bgcolor: active ? "var(--pp-primary-container)" : "var(--pp-panel-hi)",
                    },
                  }}
                >
                  <Box component="span" sx={{ fontSize: "0.88rem", fontWeight: 600 }}>
                    {locale === "ru" ? opt.titleRu : opt.titleEn}
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      fontSize: "0.74rem",
                      color: active ? "var(--pp-on-primary-container)" : "text.secondary",
                      opacity: active ? 0.9 : 1,
                    }}
                  >
                    {locale === "ru" ? opt.subRu : opt.subEn}
                  </Box>
                </Button>
              );
            })}
          </Box>
        </Box>

        <Box
          sx={{
            p: "16px 18px",
            borderRadius: "18px",
            bgcolor: "var(--pp-surface-low)",
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          {selectedOption && (
            <Typography sx={{ fontSize: "0.88rem", color: "text.secondary", lineHeight: 1.5 }}>
              «{selectedOption.sampleText}»
            </Typography>
          )}

          <Stack
            direction="row"
            spacing={1.25}
            useFlexGap
            sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
          >
            <Button
              size="medium"
              variant="contained"
              onClick={() => playVoiceSample(voice)}
              aria-busy={playState === "loading" && playingKey === voice}
              sx={{
                bgcolor:
                  playState === "playing" && playingKey === voice
                    ? "var(--pp-primary-container)"
                    : "var(--pp-cta-bg)",
                color:
                  playState === "playing" && playingKey === voice
                    ? "var(--pp-on-primary-container)"
                    : "var(--pp-cta-fg)",
                px: 2.25,
                py: 0.8,
                fontSize: "0.84rem",
                "&:hover": {
                  bgcolor:
                    playState === "playing" && playingKey === voice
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

            {selectedOption && (
              <Typography
                sx={{
                  fontFamily: "var(--pp-font-mono), monospace",
                  fontSize: "0.72rem",
                  color: "text.secondary",
                }}
              >
                {selectedOption.edgeId}
              </Typography>
            )}
          </Stack>

          {hasPlayError && (
            <Typography role="alert" sx={{ fontSize: "0.75rem", color: "var(--pp-err)" }}>
              {t.tts.sampleUnavailable}
            </Typography>
          )}
        </Box>
      </Box>
    </Paper>
  );
}
