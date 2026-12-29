"use client";

import React, { useEffect, useRef, useState } from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { useOverview } from "@/entities/bot";
import { LocaleSwitcher } from "@/features/locale-switcher";
import { ThemeSwitcher } from "@/features/theme-switcher";
import { CloseIcon, DISCORD_INVITE_URL, DiscordIcon, MenuIcon } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

export function SiteHeader() {
  const { t } = useLocale();
  const { overview } = useOverview();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const version = overview.bot.version;

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    resizeObserver?.observe(document.documentElement);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resizeObserver?.disconnect();
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const navItems = [
    { href: "#features", label: t.nav.features },
    { href: "#tts", label: t.nav.tts },
    { href: "#commands", label: t.nav.commands },
    { href: "#blog", label: t.nav.blog },
    { href: "#install", label: t.nav.install },
  ];

  return (
    <>
      <AppBar
        position="sticky"
        color="transparent"
        sx={{
          bgcolor: "var(--pp-header-bg)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--pp-line)",
        }}
      >
        <Toolbar
          disableGutters
          className="wrap-wide topbar-inner"
          sx={{ minHeight: { xs: "56px !important", sm: "64px !important" } }}
        >
          <a href="#top" className="brand" aria-label="PatchPulse">
            <span className="brand-logo">
              <img src="/assets/logo.svg" alt="PatchPulse" width={28} height={28} decoding="async" />
            </span>
            <span className="brand-name">PatchPulse</span>
            <span className="ver-label">{version}</span>
          </a>

          <Box component="nav" className="nav" aria-label={t.nav.ariaLabel}>
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </Box>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexShrink: 0 }}>
            <ThemeSwitcher />
            <LocaleSwitcher />
            <Button
              variant="contained"
              size="small"
              className="pp-pressable"
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              startIcon={<DiscordIcon size={14} />}
              sx={{
                bgcolor: "var(--pp-cta-bg)",
                color: "var(--pp-cta-fg)",
                px: { xs: 1.2, sm: 1.5 },
                py: 0.7,
                fontSize: { xs: "0.76rem", sm: "0.82rem" },
                "&:hover": { bgcolor: "var(--pp-cta-hover)" },
              }}
            >
              {t.nav.addBot}
            </Button>
            <IconButton
              size="small"
              className="mobile-nav-btn"
              aria-label={mobileNavOpen ? t.nav.menuClose : t.nav.menuOpen}
              aria-expanded={mobileNavOpen}
              aria-controls={mobileNavOpen ? "mobile-nav-drawer" : undefined}
              onClick={() => setMobileNavOpen(true)}
              sx={{
                width: 34,
                height: 34,
                color: "text.primary",
                bgcolor: "var(--pp-surface-low)",
                border: "1px solid var(--pp-line)",
                borderRadius: "999px",
                "&:hover": { bgcolor: "var(--pp-panel-hi)" },
              }}
            >
              <MenuIcon size={16} />
            </IconButton>
          </Stack>
        </Toolbar>
        <span className="scroll-progress-track" aria-hidden="true">
          <span ref={progressBarRef} className="scroll-progress-bar" />
        </span>
      </AppBar>

      <Drawer
        id="mobile-nav-drawer"
        anchor="right"
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: 264,
              bgcolor: "var(--pp-panel-hi)",
              backgroundImage: "none",
              p: 2,
            },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 1,
          }}
        >
          <Typography sx={{ fontWeight: 600, fontSize: "0.95rem" }}>PatchPulse</Typography>
          <IconButton
            size="small"
            aria-label={t.nav.menuClose}
            onClick={() => setMobileNavOpen(false)}
            sx={{ color: "text.secondary" }}
          >
            <CloseIcon size={16} />
          </IconButton>
        </Box>
        <Divider sx={{ borderColor: "var(--pp-line)", mb: 1 }} />
        <Box component="nav" aria-label={t.nav.ariaLabel}>
          <List disablePadding>
            {navItems.map((item) => (
              <ListItemButton
                key={item.href}
                component="a"
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                sx={{ borderRadius: "12px", py: 1 }}
              >
                <ListItemText
                  primary={item.label}
                  slotProps={{ primary: { sx: { fontSize: "0.94rem", fontWeight: 500 } } }}
                />
              </ListItemButton>
            ))}
          </List>
        </Box>
        <Divider sx={{ borderColor: "var(--pp-line)", my: 1.5 }} />
        <Button
          variant="contained"
          fullWidth
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          startIcon={<DiscordIcon size={15} />}
          onClick={() => setMobileNavOpen(false)}
          sx={{
            bgcolor: "var(--pp-cta-bg)",
            color: "var(--pp-cta-fg)",
            py: 1,
            "&:hover": { bgcolor: "var(--pp-cta-hover)" },
          }}
        >
          {t.nav.addBot}
        </Button>
      </Drawer>
    </>
  );
}
