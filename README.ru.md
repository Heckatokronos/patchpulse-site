# PatchPulse Site `v0.9.0` (Next.js 16.5 SSR · Material UI v9 · Node.js 26 LTS · FSD · Docker)

[English](README.md) | **Русский**

Серверный (SSR) сайт-витрина для Discord-бота **PatchPulse** на **Next.js 16.5**, **React 19**, **Material UI (MUI v9)**, **Node.js 26 LTS** и архитектуре **Feature-Sliced Design (FSD)**.

- **Сайт:** [slatejournal.xyz](https://slatejournal.xyz)
- **Репозиторий бота:** [Heckatokronos/patchpulse-bot](https://github.com/Heckatokronos/patchpulse-bot)
- **Добавить бота:** [Установить PatchPulse в Discord](https://discord.com/oauth2/authorize?client_id=1280789390100005015)

---

## Возможности
- **Резиновая широкоэкранная вёрстка и сторителлинг в 4 главах:** просторный контейнер `1440–1560px` (`Onest` + `IBM Plex Mono`), 2px индикатор прогресса прокрутки в шапке, анимации `WordReveal` / `ScrollReveal` и единая sticky-сцена, которая плавно трансформируется между живым **DiscordPreview** (`01 Патчи`, `02 Clash`, `04 Профиль`) и студией озвучки **TTS Studio** (`03 Голос`) по мере скролла (с чистой перестройкой на мобильных `< 960px`).
- **Живое read-only превью бота (6 игр), `/profile` и динамический changelog:** отображает реальные патчи **League of Legends**, **VALORANT**, **Overwatch 2**, **Deadlock**, **Counter-Strike 2** и **Dota 2**, интерактивную карточку профиля LoL (`/profile lol` с вкладками «Обзор», «Чемпионы», «Матчи» и ссылками на DPM.lol / League of Graphs), статус серверов League of Legends, бесплатную ротацию чемпионов, расписание Clash, актуальную версию, аптайм и двухколоночный журнал изменений с нативным `<details>`-архивом из локального API Rust-бота (`/api/v1/public/overview?locale=en|ru`) с отслеживанием `stale` и безопасным демо-фолбэком.
- **Интерактивные песочницы, живой Web Audio эквалайзер и поиск команд:** общий локальный тест `/clash_lfg` по ролям, 2-колоночный каталог всех 14 slash-команд с живым поиском по ключевым словам, фильтрами и копированием в один клик, а также прослушивание реальных нейросетевых голосов бота (`Дмитрий`, `Светлана`, `Christopher`, `Jenny`) с 32-полосным Web Audio `AnalyserNode` эквалайзером, живым таймером и аурой через `/api/tts-sample` (отдаёт статические `public/audio/{voice}.mp3` напрямую при наличии, иначе проксирует `edge-tts-daemon` с полным RFC 9110 `Range`, проверкой MP3-заголовка, cooldown ошибок и отдачей stale-кэша при сбоях демона).
- **Локализация RU / EN:** SSR-автоопределение по cookie `pp-locale` и заголовку `Accept-Language`, мгновенный переключатель в шапке (`RU` / `EN`) с динамической подгрузкой словаря, мобильное выдвижное меню навигации (`< 960px`), локализованный интерфейс и локализованные ленты Riot / Blizzard.
- **Android Material You и iOS Liquid Glass:** автоматически включает **Liquid Glass** на iPhone / iPad / Apple Safari (стекло с `backdrop-filter` только на верхнеуровневых контейнерах без просадок FPS, спекулярные блики и поддержка «Уменьшения прозрачности») и **Material You** на Android / desktop (zero-FOUC `@media (prefers-color-scheme: light)` на SSR + `AccentColor` с гарантированным контрастом WCAG AA >= 4.5:1), плюс ручной переключатель `Авто / Material / Liquid`, `Авто / Тёмная / Светлая`, пресеты и свой цвет в шапке.
- **Быстрый SSR, изолированный таймер и микрокэш:** единый `globalThis` SWR-кэш (60 сек) со строгой проверкой схемы и потоковым лимитом 256 КиБ UTF-8, отдельный `ClockContext` (15-секундные тики обновляют только метки времени, не перерисовывая всю страницу), `next/dynamic` со скелетонами, LRU in-memory кэш тем MUI, `React.cache()`, `optimizePackageImports` для MUI и готовый 30-секундный микрокэш Nginx (`$uri|$pp_lang_bucket|$pp_apple_bucket` с обходом по cookie и prefetch).

---

## Архитектура (Feature-Sliced Design)
```text
src/
├── proxy.ts                 # Next.js 16 proxy: per-request nonce CSP и HSTS
├── app/                     # Next.js App Router (layout, page, providers, styles/{base,story,preview,sections,responsive-and-modes}.css, /api/health, /api/live, /api/tts-sample)
├── views/home/              # Композиция главной страницы и синхронизация скролла со сценой
├── widgets/                 # Самостоятельные секции (header, opening, story-showcase, discord-preview + tabs/profile/*, commands-section, changelog, install-section, footer)
├── features/                # Интеракции (clash-lfg, tts-playground + audioVisualizer, commands-filter, invite-copy, legal-modal, locale-switcher, theme-switcher)
├── entities/                # Доменные сущности (bot: types/format/ClockContext/server API; news: SafeMarkdown/meta)
└── shared/                  # Общие примитивы (config, sanitize, rate-limit, motion, useClipboardCopy, i18n, theme, Modal, WordReveal, ScrollReveal, Icons)
```

---

## Безопасность и изоляция ресурсов
- **Изоляция API бота и TTS-демона:** Rust-бот (`127.0.0.1:8766`) и Python `edge-tts-daemon` (`127.0.0.1:8765`) слушают строго loopback и поддерживают проверку `X-Internal-Token` в постоянном времени (`BOT_API_TOKEN`, опциональный `TTS_DAEMON_TOKEN`).
- **Nonce CSP на каждый запрос и security-заголовки:** `src/proxy.ts` генерирует криптостойкий 128-битный nonce (`script-src 'self' 'nonce-...' 'strict-dynamic'`), передаёт `x-nonce` в `AppRouterCacheProvider` (MUI), а также выставляет `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` и `Cross-Origin-Opener-Policy`.
- **Изоляция Docker-контейнера:**
  - `output: "standalone"` + `images: { unoptimized: true }` (без `sharp` и разрастания `.next/cache/images`);
  - слушает строго `127.0.0.1:3000/tcp` за Nginx (`443/TCP`), не трогая `443/UDP` и внешние интерфейсы;
  - отдельный нелимитируемый `/api/health` для Docker `HEALTHCHECK`;
  - жёсткие лимиты: `mem_limit: 512m`, `memswap_limit: 512m`, `NODE_OPTIONS=--max-old-space-size=384`, `cpus: "1.00"`, `pids_limit: 128`;
  - non-root (`nextjs:1001`), `read_only: true`, `tmpfs` с `noexec,nosuid,nodev` (`uid=1001,gid=1001,mode=0700` на `/app/.next/cache`), `cap_drop: [ALL]`, `no-new-privileges:true`, ротация логов (`10m × 3`).
- **Ноль XSS / инъекций:** `SafeMarkdown` рендерит текст патчноутов строго через React-узлы без `dangerouslySetInnerHTML`, URL проверяются на отсутствие учётных данных, небезопасных схем и нестандартных портов, обложки ограничены белым списком CDN Riot, Steam и Blizzard (`clan.fastly.steamstatic.com`, `cmsassets.rgpub.io`, `images.contentstack.io`, `blz-contentstack-images.akamaized.net`, `ddragon.leagueoflegends.com`).
- **Защита от спама:** раздельный 60с SWR-кэш на каждую локаль + дедупликация запросов + rate-limit по доверенному `X-Real-IP` на `/api/live` и `/api/tts-sample` + строгая защита от копирования и выделения текста в маркетинговых блоках, инструкциях и превью-карточках (выделение открыто только для строк каталога команд и полей поиска, а команды и ссылка приглашения копируются по кнопкам).

---

## Первичная установка на VPS (Docker + Nginx)

Тестирование (`tsc --noEmit`, `next build`, `node --test tests/unit.test.mjs tests/review.test.cjs`) и сборка образа (`node:26-alpine`) происходят в **GitHub Actions** (`.github/workflows/deploy.yml`) с публикацией в `ghcr.io/heckatokronos/patchpulse-site:latest`: на VPS не нужен Node.js и не расходуется CPU на сборку.

### 1. Включить локальный API в Rust-боте
```bash
TOKEN=$(openssl rand -hex 32)
echo "WEB_API_BIND=127.0.0.1:8766" >> /opt/patchpulse-bot/.env
echo "WEB_API_TOKEN=$TOKEN" >> /opt/patchpulse-bot/.env
chmod 600 /opt/patchpulse-bot/.env
systemctl restart patchpulse
```

### 2. Настроить `/opt/patchpulse-site` на VPS
```bash
mkdir -p /opt/patchpulse-site

cat <<EOF > /opt/patchpulse-site/.env
BOT_API_URL=http://127.0.0.1:8766
BOT_API_TOKEN=$TOKEN
BOT_CACHE_TTL_SECS=60
TTS_DAEMON_URL=http://127.0.0.1:8765/tts
# Опционально: должен совпадать с TTS_DAEMON_TOKEN в edge-tts-daemon.service
# TTS_DAEMON_TOKEN=
EOF
chmod 600 /opt/patchpulse-site/.env

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/docker-compose.yml \
  -o /opt/patchpulse-site/docker-compose.yml

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/update.sh \
  -o /opt/patchpulse-site/update.sh
chmod +x /opt/patchpulse-site/update.sh
```

*(Если пакет в GHCR приватный, предварительно выполните один раз `docker login ghcr.io`. Для воспроизводимых сборок с `npm ci` можно сгенерировать и закоммитить `package-lock.json` через Docker: `docker run --rm -v "$PWD":/app -w /app node:26-alpine npm install --package-lock-only`.)*

### 3. Запустить сайт и подключить Nginx
```bash
/opt/patchpulse-site/update.sh
```

`update.sh` скачивает новый образ, проверяет `/api/health` и живую интеграцию с ботом (`/api/live?locale=en&fresh=1`), а при сбое автоматически откатывает контейнер на предыдущий локальный образ.

Затем обновите конфиг сайта в `/etc/nginx/sites-available/` по примеру [`deploy/nginx-slatejournal.conf`](deploy/nginx-slatejournal.conf) (проксирует `443/TCP` на `http://127.0.0.1:3000` с опциональным 30с SSR-микрокэшем, не затрагивая `443/UDP`), проверьте `nginx -t` и выполните `systemctl reload nginx`.

### Дальнейшие обновления на VPS
После любого `git push` в `main` и зелёной сборки GitHub Actions просто выполните:
```bash
/opt/patchpulse-site/update.sh
```
