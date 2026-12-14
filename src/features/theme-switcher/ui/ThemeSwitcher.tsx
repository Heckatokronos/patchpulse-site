"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useLocale } from "@/shared/lib/i18n";
import {
  THEME_PRESETS,
  useThemeSettings,
  type ThemeModePref,
  type ThemeSurfacePref,
} from "@/shared/lib/theme";

export function ThemeSwitcher() {
  const { locale, t } = useLocale();
  const {
    prefs,
    platformSurface,
    systemAccentHex,
    activeSeedHex,
    setMode,
    setSurface,
    setSeedId,
    setCustomHex,
  } = useThemeSettings();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const open = Boolean(anchorEl);

  const surfaces: { key: ThemeSurfacePref; label: string }[] = [
    { key: "auto", label: t.theme.surfaceAuto },
    { key: "material", label: t.theme.surfaceMaterial },
    { key: "liquid", label: t.theme.surfaceLiquid },
  ];

  const modes: { key: ThemeModePref; label: string }[] = [
    { key: "system", label: t.theme.modeAuto },
    { key: "dark", label: t.theme.modeDark },
    { key: "light", label: t.theme.modeLight },
  ];

  return (
    <>
      <IconButton
        size="small"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-label={t.theme.buttonAria}
        aria-expanded={open ? "true" : undefined}
        sx={{
          width: 34,
          height: 34,
          borderRadius: "999px",
          bgcolor: "var(--pp-panel)",
          "&:hover": {
            bgcolor: "var(--pp-primary-container)",
          },
        }}
      >
        <Box
          component="span"
          sx={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            bgcolor: "primary.main",
            boxShadow: "0 0 0 2px var(--pp-canvas), 0 0 0 3px var(--pp-line-hi)",
            display: "block",
          }}
        />
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: 304,
              p: 2,
            },
          },
        }}
      >
        <Typography sx={{ fontSize: "0.86rem", fontWeight: 600, mb: 1.5 }}>
          {t.theme.title}
        </Typography>

        <Typography sx={{ fontSize: "0.74rem", color: "text.secondary", mb: 0.75 }}>
          {t.theme.surfaceLabel}
        </Typography>
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            p: "4px",
            borderRadius: "999px",
            bgcolor: "var(--pp-surface-low)",
            mb: prefs.surface === "auto" ? 0.75 : 1.5,
          }}
        >
          {surfaces.map((s) => {
            const active = prefs.surface === s.key;
            return (
              <Button
                key={s.key}
                size="small"
                fullWidth
                variant="text"
                onClick={() => setSurface(s.key)}
                sx={{
                  py: 0.5,
                  px: 1,
                  fontSize: "0.75rem",
                  ...(active
                    ? {
                        bgcolor: "var(--pp-primary-container)",
                        color: "var(--pp-on-primary-container)",
                      }
                    : { color: "text.secondary" }),
                }}
              >
                {s.label}
              </Button>
            );
          })}
        </Stack>
        {prefs.surface === "auto" && (
          <Typography sx={{ fontSize: "0.7rem", color: "text.disabled", mb: 1.5, lineHeight: 1.35 }}>
            {platformSurface === "liquid"
              ? t.theme.surfaceAutoLiquidHint
              : t.theme.surfaceAutoMaterialHint}
          </Typography>
        )}

        <Divider sx={{ borderColor: "var(--pp-line)", mb: 1.5 }} />

        <Typography sx={{ fontSize: "0.74rem", color: "text.secondary", mb: 0.75 }}>
          {t.theme.modeLabel}
        </Typography>
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            p: "4px",
            borderRadius: "999px",
            bgcolor: "var(--pp-surface-low)",
            mb: 1.5,
          }}
        >
          {modes.map((m) => {
            const active = prefs.mode === m.key;
            return (
              <Button
                key={m.key}
                size="small"
                fullWidth
                variant="text"
                onClick={() => setMode(m.key)}
                sx={{
                  py: 0.5,
                  px: 1,
                  fontSize: "0.75rem",
                  ...(active
                    ? {
                        bgcolor: "var(--pp-primary-container)",
                        color: "var(--pp-on-primary-container)",
                      }
                    : { color: "text.secondary" }),
                }}
              >
                {m.label}
              </Button>
            );
          })}
        </Stack>

        <Divider sx={{ borderColor: "var(--pp-line)", mb: 1.5 }} />

        <Typography sx={{ fontSize: "0.74rem", color: "text.secondary", mb: 0.85 }}>
          {t.theme.paletteLabel}
        </Typography>

        <Button
          fullWidth
          size="small"
          variant="outlined"
          onClick={() => setSeedId("system")}
          sx={{
            justifyContent: "flex-start",
            gap: 1,
            py: 0.7,
            px: 1.25,
            mb: 1,
            fontSize: "0.75rem",
            borderColor: prefs.seedId === "system" ? "primary.main" : "var(--pp-line-hi)",
            bgcolor: prefs.seedId === "system" ? "var(--pp-teal-soft)" : "transparent",
            color: "text.primary",
          }}
        >
          <Box
            component="span"
            sx={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              flexShrink: 0,
              bgcolor: systemAccentHex ?? "#18c2b4",
              border: "1px solid rgba(255,255,255,0.25)",
            }}
          />
          <span>{t.theme.systemMaterialYou}</span>
        </Button>

        <Typography sx={{ fontSize: "0.7rem", color: "text.disabled", mb: 1.25, lineHeight: 1.4 }}>
          {systemAccentHex
            ? `${t.theme.systemDetected} ${systemAccentHex.toUpperCase()}`
            : t.theme.systemFallback}
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 0.75,
            mb: 1.25,
          }}
        >
          {THEME_PRESETS.map((preset) => {
            const active = prefs.seedId === preset.id;
            return (
              <Button
                key={preset.id}
                size="small"
                variant="outlined"
                onClick={() => setSeedId(preset.id)}
                sx={{
                  justifyContent: "flex-start",
                  gap: 0.75,
                  px: 0.9,
                  py: 0.55,
                  minWidth: 0,
                  fontSize: "0.72rem",
                  borderColor: active ? "primary.main" : "var(--pp-line-hi)",
                  bgcolor: active ? "var(--pp-teal-soft)" : "transparent",
                  color: "text.primary",
                }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    flexShrink: 0,
                    bgcolor: preset.hex,
                  }}
                />
                <Box
                  component="span"
                  sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                >
                  {locale === "ru" ? preset.labelRu : preset.labelEn}
                </Box>
              </Button>
            );
          })}
        </Box>

        <Box
          component="label"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            px: 1.2,
            py: 0.65,
            borderRadius: "8px",
            border: `1px solid ${prefs.seedId === "custom" ? "var(--pp-teal)" : "var(--pp-line-hi)"}`,
            bgcolor: prefs.seedId === "custom" ? "var(--pp-teal-soft)" : "var(--pp-canvas)",
            cursor: "pointer",
            fontSize: "0.75rem",
            color: "text.secondary",
          }}
        >
          <span>{t.theme.customColor}</span>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <Box
              component="span"
              sx={{ fontFamily: "var(--pp-font-mono), monospace", fontSize: "0.7rem" }}
            >
              {activeSeedHex.toUpperCase()}
            </Box>
            <input
              type="color"
              value={prefs.seedId === "custom" ? prefs.customHex : activeSeedHex}
              onChange={(e) => setCustomHex(e.target.value)}
              aria-label={t.theme.customColor}
              style={{
                width: 22,
                height: 22,
                border: "none",
                background: "transparent",
                padding: 0,
                cursor: "pointer",
              }}
            />
          </Stack>
        </Box>

        <Divider sx={{ borderColor: "var(--pp-line)", my: 1.5 }} />

        <Stack spacing={0.75}>
          <Button
            fullWidth
            size="small"
            variant="outlined"
            href="/hero"
            onClick={() => setAnchorEl(null)}
            sx={{
              justifyContent: "space-between",
              px: 1.25,
              py: 0.7,
              fontSize: "0.74rem",
              borderColor: "var(--pp-line-hi)",
              color: "text.primary",
              "&:hover": {
                borderColor: "#f51c20",
                bgcolor: "rgba(245, 28, 32, 0.1)",
              },
            }}
          >
            <span>{t.theme.altDesignLabel}</span>
            <Box component="span" sx={{ color: "#f51c20", fontWeight: 700 }}>
              ↗
            </Box>
          </Button>

          <Button
            fullWidth
            size="small"
            variant="outlined"
            href="/fresh"
            onClick={() => setAnchorEl(null)}
            sx={{
              justifyContent: "space-between",
              px: 1.25,
              py: 0.7,
              fontSize: "0.74rem",
              borderColor: "var(--pp-line-hi)",
              color: "text.primary",
              "&:hover": {
                borderColor: "#e1e53f",
                bgcolor: "rgba(225, 229, 63, 0.14)",
              },
            }}
          >
            <span>{t.theme.freshDesignLabel}</span>
            <Box component="span" sx={{ color: "#e1e53f", fontWeight: 700 }}>
              ↗
            </Box>
          </Button>
        </Stack>
        <Typography sx={{ fontSize: "0.69rem", color: "text.disabled", mt: 0.75, lineHeight: 1.35 }}>
          {t.theme.altDesignHint}
        </Typography>
      </Popover>
    </>
  );
}
