# PatchPulse Site `v0.8.0` (Next.js 16.5 SSR · Material UI v9 · Node.js 26 LTS · FSD · Docker)

[English](README.md) | **Русский**

Серверный (SSR) сайт-витрина для Discord-бота **PatchPulse** на **Next.js 16.5**, **React 19**, **Material UI (MUI v9)**, **Node.js 26 LTS** и архитектуре **Feature-Sliced Design (FSD)**.

- **Сайт:** [slatejournal.xyz](https://slatejournal.xyz)
- **Репозиторий бота:** [Heckatokronos/patchpulse-bot](https://github.com/Heckatokronos/patchpulse-bot)
- **Добавить бота:** [Установить PatchPulse в Discord](https://discord.com/oauth2/authorize?client_id=1280789390100005015)

---

## Возможности
- **Живое read-only превью бота (6 игр) и динамический changelog:** отображает реальные патчи **League of Legends**, **VALORANT**, **Overwatch 2**, **Deadlock**, **Counter-Strike 2** и **Dota 2**, статус серверов League of Legends, бесплатную ротацию чемпионов, расписание Clash, актуальную версию, аптайм и авто-архивируемый журнал изменений из локального API Rust-бота (`/api/v1/public/overview?locale=en|ru`) с отслеживанием `stale` и безопасным демо-фолбэком.
- **Интерактивные песочницы и реальная озвучка:** общий локальный тест `/clash_lfg` по ролям, каталог всех 14 slash-команд (включая `/profile`, `/game` и `/setup`), а также прослушивание реальных нейросетевых голосов бота (`Дмитрий`, `Светлана`, `Christopher`, `Jenny`) через кэшируемый `/api/tts-sample` (полный RFC 9110 `Range`, включая `bytes=-N` / `416`, и валидация MP3-сигнатуры).
- **Локализация RU / EN:** SSR-автоопределение по cookie `pp-locale` и заголовку `Accept-Language`, мгновенный переключатель в шапке (`RU` / `EN`) с динамической подгрузкой словаря, локализованный интерфейс и локализованные ленты Riot / Blizzard.
- **Android Material You и iOS Liquid Glass:** автоматически включает **Liquid Glass** на iPhone / iPad / Apple Safari (стекло с `backdrop-filter` только на верхнеуровневых контейнерах без просадок FPS, спекулярные блики и поддержка «Уменьшения прозрачности») и **Material You** на Android / desktop (`prefers-color-scheme` + `AccentColor` с гарантированным контрастом WCAG AA >= 4.5:1), плюс ручной переключатель `Авто / Material / Liquid`, `Авто / Тёмная / Светлая`, пресеты и свой цвет в шапке.
- **Быстрый SSR, ленивые чанки и микрокэш:** единый `globalThis` SWR-кэш (60 сек) со строгой проверкой схемы и потоковым лимитом 256 КиБ UTF-8, `next/dynamic` для модалок, поповера темы и неактивных вкладок превью, in-memory кэш собранных тем MUI между SSR-запросами, дедупликация заголовков через `React.cache()`, `optimizePackageImports` для MUI и готовый 30-секундный микрокэш Nginx (с обходом при кастомных cookie темы/языка).

---

## Архитектура (Feature-Sliced Design)
```text
src/
├── app/                     # Next.js App Router (layout, page, globals.css, providers, /api/live, /api/tts-sample)
├── views/home/              # Композиция главной страницы
├── widgets/                 # Самостоятельные секции (header, opening, discord-preview, features-showcase, tts-section, commands-section, changelog, install-section, footer)
├── features/                # Интеракции (clash-lfg, tts-playground, commands-filter, invite-copy, legal-modal, locale-switcher, theme-switcher)
├── entities/                # Доменные сущности (bot: types/format/server API; news: SafeMarkdown/meta)
└── shared/                  # Общие примитивы (config, sanitize, rate-limit, i18n, theme, Modal, DiscordIcon)
```

---

## Безопасность и изоляция ресурсов
- **Изоляция API бота:** Rust-бот слушает строго `127.0.0.1:8766`, принимает только `GET` и проверяет `X-Internal-Token` в постоянном времени.
- **Изоляция Docker-контейнера:**
  - `output: "standalone"` + `images: { unoptimized: true }` (без `sharp` и разрастания `.next/cache/images`);
  - слушает строго `127.0.0.1:3000/tcp` за Nginx (`443/TCP`), не трогая `443/UDP` и внешние интерфейсы;
  - жёсткие лимиты: `mem_limit: 512m`, `memswap_limit: 512m`, `NODE_OPTIONS=--max-old-space-size=384`, `cpus: "1.00"`, `pids_limit: 128`;
  - non-root (`nextjs:1001`), `read_only: true`, `tmpfs` для `/tmp` и `/app/.next/cache`, `cap_drop: [ALL]`, `no-new-privileges:true`, ротация логов (`10m × 3`).
- **Ноль XSS / инъекций:** `SafeMarkdown` рендерит текст патчноутов строго через React-узлы без `dangerouslySetInnerHTML`, ссылки проверяются на `http:`/`https:`, обложки ограничены белым списком CDN Riot, Steam и Blizzard (`clan.fastly.steamstatic.com`, `cmsassets.rgpub.io`, `images.contentstack.io`, `blz-contentstack-images.akamaized.net`, `ddragon.leagueoflegends.com`).
- **Защита от спама и копирования:** раздельный 60с SWR-кэш на каждую локаль + дедупликация запросов + per-IP rate-limit на `/api/live` и `/api/tts-sample` + строгие заголовки (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`) + запрет выделения и копирования текста.

---

## Первичная установка на VPS (Docker + Nginx)

Тестирование (`tsc --noEmit`, `next build`, `node --test tests/review.test.cjs`) и сборка образа (`node:26-alpine`) происходят в **GitHub Actions** (`.github/workflows/deploy.yml`) с публикацией в `ghcr.io/heckatokronos/patchpulse-site:latest` — на VPS не нужен Node.js и не расходуется CPU на сборку.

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
EOF
chmod 600 /opt/patchpulse-site/.env

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/docker-compose.yml \
  -o /opt/patchpulse-site/docker-compose.yml

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/update.sh \
  -o /opt/patchpulse-site/update.sh
chmod +x /opt/patchpulse-site/update.sh
```

*(Если пакет в GHCR приватный, предварительно выполните один раз `docker login ghcr.io`.)*

### 3. Запустить сайт и подключить Nginx
```bash
/opt/patchpulse-site/update.sh
```

Затем обновите конфиг сайта в `/etc/nginx/sites-available/` по примеру [`deploy/nginx-slatejournal.conf`](deploy/nginx-slatejournal.conf) (проксирует `443/TCP` на `http://127.0.0.1:3000` с опциональным 30с SSR-микрокэшем, не затрагивая `443/UDP`), проверьте `nginx -t` и выполните `systemctl reload nginx`.

### Дальнейшие обновления на VPS
После любого `git push` в `main` и зелёной сборки GitHub Actions просто выполните:
```bash
/opt/patchpulse-site/update.sh
```
