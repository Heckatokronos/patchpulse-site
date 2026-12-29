# PatchPulse Site `v0.9.0` (Next.js 16.5 SSR · Material UI v9 · Node.js 26 LTS · FSD · Docker)

**English** | [Русский](README.ru.md)

Server-side rendered (SSR) showcase website for the **PatchPulse** Discord bot, built with **Next.js 16.5**, **React 19**, **Material UI (MUI v9)**, **Node.js 26 LTS**, and **Feature-Sliced Design (FSD)**.

- **Live Site:** [slatejournal.xyz](https://slatejournal.xyz)
- **Bot Repository:** [Heckatokronos/patchpulse-bot](https://github.com/Heckatokronos/patchpulse-bot)
- **Invite Bot:** [Add PatchPulse to Discord](https://discord.com/oauth2/authorize?client_id=1280789390100005015)

---

## Features
- **Fluid Widescreen & 4-Chapter Storytelling Metamorphosis:** fluid `1440–1560px` editorial canvas (`Onest` + `IBM Plex Mono`), 2px header scroll-progress bar, `WordReveal` / `ScrollReveal` motion primitives, and a sticky stage that morphs between the live **DiscordPreview** (`01 Patches`, `02 Clash`, `04 Profile`) and the **Web Audio TTS Studio** (`03 Voice`) as you scroll (collapsing cleanly below `960px`).
- **Live Read-Only Bot Preview (6 Games), `/profile` Showcase & Dynamic Changelog:** streams real-time patch notes for **League of Legends**, **VALORANT**, **Overwatch 2**, **Deadlock**, **Counter-Strike 2**, and **Dota 2**, plus interactive LoL player profile cards (`/profile lol` with `Overview`, `Champions`, and `Matches` views + DPM.lol / League of Graphs links), League of Legends server status, free champion rotations, Clash schedules, bot version/uptime, and a split sticky changelog with a native `<details>` archive from the local Rust bot API (`/api/v1/public/overview?locale=en|ru`) with `stale` tracking and graceful demo fallback.
- **Interactive Sandboxes, Real-Time Web Audio TTS Equalizer & Command Search:** shared `/clash_lfg` 5-role claiming, 2-column widescreen directory of all 14 slash commands with live keyword search, category tabs, and one-click copy buttons, and real neural TTS samples for all 4 bot voices (`Dmitry`, `Svetlana`, `Christopher`, `Jenny`) with a live Web Audio `AnalyserNode` 32-bar equalizer, breathing aura, and playback timer via `/api/tts-sample` (serves bundled `public/audio/{voice}.mp3` directly when present, otherwise proxies `edge-tts-daemon` with full RFC 9110 `Range`, MP3 header validation, failure cooldown, and indefinite stale-on-error serving).
- **RU / EN Localization:** SSR auto-detection via `pp-locale` cookie and `Accept-Language` header, instant header switcher (`RU` / `EN`) with dynamic secondary locale chunks, localized Discord previews, unified mobile navigation drawer (`< 960px`), and localized Riot / Blizzard feeds.
- **Android Material You & iOS Liquid Glass Theming:** automatically selects **Liquid Glass** on iPhone / iPad / Apple Safari (GPU-safe top-level `backdrop-filter` glass + specular highlights + `prefers-reduced-transparency` fallback) and **Material You** on Android / desktop (zero-FOUC `@media (prefers-color-scheme: light)` SSR defaults + OS `AccentColor` detection with WCAG AA >= 4.5:1 Material Design 3 tonal palettes), with manual `Auto / Material / Liquid` + `Auto / Dark / Light` + presets + custom seed picker in the header.
- **Fast SSR, Isolated Clock & Microcaching:** shared `globalThis` Stale-While-Revalidate (60s) server cache with strict schema & 256 KiB UTF-8 byte-cap validation, dedicated `ClockContext` isolating 15s relative-timestamp ticks from the rest of the page, `next/dynamic` lazy loading with skeletons, LRU in-memory MUI theme caching, `React.cache()` request deduplication, `optimizePackageImports` for MUI, and ready-to-use Nginx 30s SSR microcaching (`$uri|$pp_lang_bucket|$pp_apple_bucket` with cookie & prefetch bypass).

---

## Architecture (Feature-Sliced Design)
```text
src/
├── proxy.ts                 # Next.js 16 per-request nonce CSP & HSTS proxy
├── app/                     # Next.js App Router (layout, page, providers, styles/{base,story,preview,sections,responsive-and-modes}.css, /api/health, /api/live, /api/tts-sample)
├── views/home/              # Home page composition & scroll-synced stage coordination
├── widgets/                 # Self-contained sections (header, opening, story-showcase, discord-preview + tabs/profile/*, commands-section, changelog, install-section, footer)
├── features/                # Interactive flows (clash-lfg, tts-playground + audioVisualizer, commands-filter, invite-copy, legal-modal, locale-switcher, theme-switcher)
├── entities/                # Domain models (bot: types/format/ClockContext/server API; news: SafeMarkdown/meta)
└── shared/                  # Shared primitives (config, sanitize, rate-limit, motion, useClipboardCopy, i18n, theme, Modal, WordReveal, ScrollReveal, Icons)
```

---

## Security & Resource Isolation
- **Loopback Bot & TTS Daemon Isolation:** the Rust bot (`127.0.0.1:8766`) and Python `edge-tts-daemon` (`127.0.0.1:8765`) bind strictly to loopback and support constant-time `X-Internal-Token` authentication (`BOT_API_TOKEN`, optional `TTS_DAEMON_TOKEN`).
- **Per-Request Nonce CSP & Security Headers:** `src/proxy.ts` generates a cryptographic 128-bit nonce per request (`script-src 'self' 'nonce-...' 'strict-dynamic'`), forwards `x-nonce` to MUI's `AppRouterCacheProvider`, and sets `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`.
- **Hardened Docker Container:**
  - `output: "standalone"` + `images: { unoptimized: true }` (no `sharp` CPU spikes or `.next/cache/images` growth);
  - listens strictly on `127.0.0.1:3000/tcp` behind Nginx (`443/TCP`), leaving `443/UDP` and public interfaces untouched;
  - dedicated unthrottled `/api/health` endpoint for Docker `HEALTHCHECK`;
  - strict resource caps: `mem_limit: 512m`, `memswap_limit: 512m`, `NODE_OPTIONS=--max-old-space-size=384`, `cpus: "1.00"`, `pids_limit: 128`;
  - non-root (`nextjs:1001`), `read_only: true`, `tmpfs` with `noexec,nosuid,nodev` (`uid=1001,gid=1001,mode=0700` on `/app/.next/cache`), `cap_drop: [ALL]`, `no-new-privileges:true`, log rotation (`10m × 3`).
- **Zero XSS / Injections:** `SafeMarkdown` renders patch notes strictly as React nodes without `dangerouslySetInnerHTML`; URLs reject credentials, non-HTTP(S) schemes, and non-default image ports; remote cover images are restricted to Riot, Steam, and Blizzard CDN allowlists (`clan.fastly.steamstatic.com`, `cmsassets.rgpub.io`, `images.contentstack.io`, `blz-contentstack-images.akamaized.net`, `ddragon.leagueoflegends.com`).
- **Abuse Protection:** per-locale 60s SWR server cache + in-flight deduplication + trusted `X-Real-IP` rate limiting on `/api/live` & `/api/tts-sample` + strict copy/selection protection across marketing prose, setup steps, and preview cards (selection restricted to command rows and search inputs; dedicated copy buttons for commands and invite links).

---

## VPS Deployment (Docker + Nginx)

Docker images (`node:26-alpine`) are tested (`tsc --noEmit`, `next build`, `node --test tests/unit.test.mjs tests/review.test.cjs`) and built automatically in **GitHub Actions** (`.github/workflows/deploy.yml`), then published to `ghcr.io/heckatokronos/patchpulse-site:latest` without needing Node.js or build CPU on the VPS.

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
TTS_DAEMON_URL=http://127.0.0.1:8765/tts
# Optional: match TTS_DAEMON_TOKEN in edge-tts-daemon.service
# TTS_DAEMON_TOKEN=
EOF
chmod 600 /opt/patchpulse-site/.env

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/docker-compose.yml \
  -o /opt/patchpulse-site/docker-compose.yml

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/update.sh \
  -o /opt/patchpulse-site/update.sh
chmod +x /opt/patchpulse-site/update.sh
```

*(If the GHCR package is private, run `docker login ghcr.io` once beforehand. To optionally commit a reproducible `package-lock.json` via Docker without installing Node locally, run `docker run --rm -v "$PWD":/app -w /app node:26-alpine npm install --package-lock-only`.)*

### 3. Start the site and connect Nginx
```bash
/opt/patchpulse-site/update.sh
```

`update.sh` pulls the new image, verifies `/api/health` and live bot connectivity (`/api/live?locale=en&fresh=1`), and automatically rolls back to the previous local image if verification fails.

Configure Nginx using [`deploy/nginx-slatejournal.conf`](deploy/nginx-slatejournal.conf) (proxies `443/TCP` to `http://127.0.0.1:3000` with optional 30s SSR microcaching, without touching `443/UDP`), verify with `nginx -t`, and run `systemctl reload nginx`.

### Subsequent Updates
After pushing to `main` and waiting for the green GitHub Actions build:
```bash
/opt/patchpulse-site/update.sh
```
