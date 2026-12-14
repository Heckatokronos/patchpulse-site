"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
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
    <Paper
      sx={{
        bgcolor: "background.paper",
        border: "1px solid var(--pp-line)",
        borderRadius: "var(--pp-corner)",
        overflow: "hidden",
      }}
    >
      <Box className="tts-wave">
        <img src="/assets/banner.svg" alt="Звуковая волна" />
      </Box>

      <Box sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: "0.78rem", fontWeight: 500, color: "text.secondary", mb: 1 }}>
            Базовый голос (/voice)
          </Typography>
          <Box className="voice-grid">
            {VOICE_OPTIONS.map((opt) => {
              const active = voice === opt.key;
              return (
                <Button
                  key={opt.key}
                  variant="outlined"
                  onClick={() => setVoice(opt.key)}
                  sx={{
                    justifyContent: "flex-start",
                    textAlign: "left",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    px: 1.4,
                    py: 1.1,
                    borderColor: active ? "primary.main" : "var(--pp-line-hi)",
                    bgcolor: active ? "rgba(24, 194, 180, 0.08)" : "var(--pp-canvas)",
                    color: "text.primary",
                    "&:hover": {
                      borderColor: active ? "primary.main" : "#3d4861",
                      bgcolor: active ? "rgba(24, 194, 180, 0.12)" : "var(--pp-panel-hi)",
                    },
                  }}
                >
                  <Box component="span" sx={{ fontSize: "0.84rem", fontWeight: 600 }}>
                    {opt.title}
                  </Box>
                  <Box component="span" sx={{ fontSize: "0.73rem", color: "text.disabled" }}>
                    {opt.sub}
                  </Box>
                </Button>
              );
            })}
          </Box>
        </Box>

        <TextField
          id="ttsTestInput"
          label="Проверь свою фразу"
          size="small"
          fullWidth
          value={input}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          onChange={(e) => setInput(e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              bgcolor: "var(--pp-canvas)",
              fontSize: "0.86rem",
              "& fieldset": { borderColor: "var(--pp-line-hi)" },
            },
          }}
        />

        <Box
          sx={{
            p: "11px 13px",
            borderRadius: "8px",
            bgcolor: "var(--pp-canvas)",
            border: "1px solid var(--pp-line)",
            fontSize: "0.82rem",
            color: "text.secondary",
            lineHeight: 1.55,
            wordBreak: "break-word",
          }}
        >
          <div>
            <strong style={{ color: "#edf0f5", fontWeight: 500 }}>Голос:</strong> {effective}
          </div>
          <div>
            <strong style={{ color: "#edf0f5", fontWeight: 500 }}>Озвучит:</strong> «
            {normalized || "(пусто)"}»
          </div>
        </Box>
      </Box>
    </Paper>
  );
}
