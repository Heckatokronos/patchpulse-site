# PatchPulse Site `v0.8.0` (Next.js 16.5 SSR · Material UI v9 · Node.js 26 LTS · FSD · Docker)

**English** | [Русский](README.ru.md)

Server-side rendered (SSR) showcase website for the **PatchPulse** Discord bot, built with **Next.js 16.5**, **React 19**, **Material UI (MUI v9)**, **Node.js 26 LTS**, and **Feature-Sliced Design (FSD)**.

- **Live Site:** [slatejournal.xyz](https://slatejournal.xyz)
- **Bot Repository:** [Heckatokronos/patchpulse-bot](https://github.com/Heckatokronos/patchpulse-bot)
- **Invite Bot:** [Add PatchPulse to Discord](https://discord.com/oauth2/authorize?client_id=1280789390100005015)

---

## Features
- **Live Read-Only Bot Preview (6 Games) & Dynamic Changelog:** streams real-time patch notes for **League of Legends**, **VALORANT**, **Overwatch 2**, **Deadlock**, **Counter-Strike 2**, and **Dota 2**, plus League of Legends server status, free champion rotations, Clash schedules, bot version/uptime, and auto-archived release notes from the local Rust bot API (`/api/v1/public/overview?locale=en|ru`) with `stale` tracking and graceful demo fallback.
- **Interactive Sandboxes & Real Voice Audition:** shared `/clash_lfg` 5-role claiming, filterable directory of all 14 slash commands (including `/profile`, `/game`, and `/setup`), and real cached neural TTS samples for all 4 bot voices (`Dmitry`, `Svetlana`, `Christopher`, `Jenny`) via `/api/tts-sample` (full RFC 9110 `Range` including `bytes=-N` / `416` and MP3 header validation).
- **RU / EN Localization:** SSR auto-detection via `pp-locale` cookie and `Accept-Language` header, instant header switcher (`RU` / `EN`) with dynamic secondary locale chunks, localized Discord previews, and localized Riot / Blizzard feeds.
- **Android Material You & iOS Liquid Glass Theming:** automatically selects **Liquid Glass** on iPhone / iPad / Apple Safari (GPU-safe top-level `backdrop-filter` glass + specular highlights + `prefers-reduced-transparency` fallback) and **Material You** on Android / desktop (reads OS `AccentColor` + `prefers-color-scheme` to generate WCAG AA >= 4.5:1 Material Design 3 tonal palettes), with manual `Auto / Material / Liquid` + `Auto / Dark / Light` + presets + custom seed picker in the header.
- **Fast SSR, Lazy Chunks & Microcaching:** shared `globalThis` Stale-While-Revalidate (60s) server cache with strict schema & 256 KiB UTF-8 byte-cap validation, `next/dynamic` lazy loading for modals, theme popover, and inactive preview tabs, bounded in-memory MUI theme caching across SSR renders, `React.cache()` request deduplication, `optimizePackageImports` for MUI, and ready-to-use Nginx 30s SSR microcaching (with cookie bypass for personalized theme/locale).

---

## Architecture (Feature-Sliced Design)
```text
src/
├── app/                     # Next.js App Router (layout, page, globals.css, providers, /api/live, /api/tts-sample)
├── views/home/              # Home page composition
├── widgets/                 # Self-contained sections (header, opening, discord-preview, features-showcase, tts-section, commands-section, changelog, install-section, footer)
├── features/                # Interactive flows (clash-lfg, tts-playground, commands-filter, invite-copy, legal-modal, locale-switcher, theme-switcher)
├── entities/                # Domain models (bot: types/format/server API; news: SafeMarkdown/meta)
└── shared/                  # Shared primitives (config, sanitize, rate-limit, i18n, theme, Modal, DiscordIcon)
```

---

## Security & Resource Isolation
- **Loopback Bot API Isolation:** the Rust bot binds strictly to `127.0.0.1:8766`, accepts `GET` only, and validates `X-Internal-Token` in constant time.
- **Hardened Docker Container:**
  - `output: "standalone"` + `images: { unoptimized: true }` (no `sharp` CPU spikes or `.next/cache/images` growth);
  - listens strictly on `127.0.0.1:3000/tcp` behind Nginx (`443/TCP`), leaving `443/UDP` and public interfaces untouched;
  - strict resource caps: `mem_limit: 512m`, `memswap_limit: 512m`, `NODE_OPTIONS=--max-old-space-size=384`, `cpus: "1.00"`, `pids_limit: 128`;
  - non-root (`nextjs:1001`), `read_only: true`, `tmpfs` for `/tmp` and `/app/.next/cache`, `cap_drop: [ALL]`, `no-new-privileges:true`, log rotation (`10m × 3`).
- **Zero XSS / Injections:** `SafeMarkdown` renders patch notes strictly as React nodes without `dangerouslySetInnerHTML`; URLs are validated for `http:`/`https:`; remote cover images are restricted to Riot, Steam, and Blizzard CDN allowlists (`clan.fastly.steamstatic.com`, `cmsassets.rgpub.io`, `images.contentstack.io`, `blz-contentstack-images.akamaized.net`, `ddragon.leagueoflegends.com`).
- **Abuse & Content Protection:** per-locale 60s SWR server cache + in-flight deduplication + per-IP rate limiting on `/api/live` & `/api/tts-sample` + strict security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`) + client-side copy/selection guard.

---

## VPS Deployment (Docker + Nginx)

Docker images (`node:26-alpine`) are tested (`tsc --noEmit`, `next build`, and `node --test tests/review.test.cjs`) and built automatically in **GitHub Actions** (`.github/workflows/deploy.yml`), then published to `ghcr.io/heckatokronos/patchpulse-site:latest` — no Node.js installation or build CPU is needed on the VPS.

### 1. Enable the local read-only API in the Rust bot
```bash
TOKEN=$(openssl rand -hex 32)
echo "WEB_API_BIND=127.0.0.1:8766" >> /opt/patchpulse-bot/.env
echo "WEB_API_TOKEN=$TOKEN" >> /opt/patchpulse-bot/.env
chmod 600 /opt/patchpulse-bot/.env
systemctl restart patchpulse
```

### 2. Configure `/opt/patchpulse-site` on the VPS
```bash
mkdir -p /opt/patchpulse-site

cat <<EOF > /opt/patchpulse-site/.env
BOT_API_URL=http://127.0.0.1:8766
BOT_API_TOKEN=$TOKEN
BOT_CACHE_TTL_SECS=60
EOF
chmod 600 /opt/patchpulse-site/.env

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/docker-compose.yml \
  -o /opt/patchpulse-site/docker-compose.yml

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/update.sh \
  -o /opt/patchpulse-site/update.sh
chmod +x /opt/patchpulse-site/update.sh
```

*(If the GHCR package is private, run `docker login ghcr.io` once beforehand.)*

### 3. Start the site and connect Nginx
```bash
/opt/patchpulse-site/update.sh
```

Configure Nginx using [`deploy/nginx-slatejournal.conf`](deploy/nginx-slatejournal.conf) (proxies `443/TCP` to `http://127.0.0.1:3000` with optional 30s SSR microcaching, without touching `443/UDP`), verify with `nginx -t`, and run `systemctl reload nginx`.

### Subsequent Updates
After pushing to `main` and waiting for the green GitHub Actions build:
```bash
/opt/patchpulse-site/update.sh
```
