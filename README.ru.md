# PatchPulse Site (Next.js 16 SSR · Material UI v9 · FSD · Docker)

[English](README.md) | **Русский**

Серверный (SSR) сайт-витрина для Discord-бота **PatchPulse** на **Next.js `latest` (16)**, **React 19**, **Material UI (MUI v9)** и архитектуре **Feature-Sliced Design (FSD)**.

- **Сайт:** [slatejournal.xyz](https://slatejournal.xyz)
- **Репозиторий бота:** [Heckatokronos/patchpulse-bot](https://github.com/Heckatokronos/patchpulse-bot)
- **Добавить бота:** [Установить PatchPulse в Discord](https://discord.com/oauth2/authorize?client_id=1280789390100005015)

---

## Возможности
- **Живое read-only превью бота:** отображает реальные патчи LoL / Deadlock / CS2, статус серверов League of Legends, бесплатную ротацию чемпионов, расписание Clash и аптайм из локального API Rust-бота (`/api/v1/public/overview?locale=en|ru`) с безопасным демо-фолбэком.
- **Интерактивные песочницы:** локальный тест `/clash_lfg` по ролям и лаборатория TTS-нормализации с автоподбором языка прямо в браузере.
- **Локализация RU / EN:** SSR-автоопределение по cookie `pp-locale` и заголовку `Accept-Language`, мгновенный переключатель в шапке (`RU` / `EN`), локализованный интерфейс и локализованные данные Riot API.
- **Android Material You и iOS Liquid Glass:** автоматически включает **Liquid Glass** на iPhone / iPad / Apple Safari (стекло с `backdrop-filter` только на верхнеуровневых контейнерах без просадок FPS, спекулярные блики и поддержка «Уменьшения прозрачности») и **Material You** на Android / desktop (`prefers-color-scheme` + `AccentColor` из обоев), плюс ручной переключатель `Авто / Material / Liquid`, `Авто / Тёмная / Светлая`, пресеты и свой цвет в шапке.

---

## Архитектура (Feature-Sliced Design)
```text
src/
├── app/                     # Next.js App Router (layout, page, globals.css, providers, /api/live)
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
  - жёсткие лимиты: `mem_limit: 512m`, `memswap_limit: 512m`, `NODE_OPTIONS=--max-old-space-size=384`, `cpus: "0.50"`, `pids_limit: 128`;
  - non-root (`nextjs:1001`), `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`, ротация логов (`10m × 3`).
- **Ноль XSS / инъекций:** `SafeMarkdown` рендерит текст патчноутов строго через React-узлы без `dangerouslySetInnerHTML`, ссылки проверяются на `http:`/`https:`, обложки ограничены белым списком CDN Riot и Steam.
- **Защита от спама:** раздельный серверный кэш 30 сек на каждую локаль + дедупликация запросов + per-IP rate-limit на `/api/live` + строгие заголовки (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).

---

## Первичная установка на VPS (Docker + Nginx)

Сборка образа происходит в **GitHub Actions** (`.github/workflows/deploy.yml`) и публикуется в `ghcr.io/heckatokronos/patchpulse-site:latest` — на VPS не нужен Node.js и не расходуется CPU на сборку.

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
BOT_CACHE_TTL_SECS=30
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

Затем обновите конфиг сайта в `/etc/nginx/sites-available/` по примеру [`deploy/nginx-slatejournal.conf`](deploy/nginx-slatejournal.conf) (проксирует `443/TCP` на `http://127.0.0.1:3000`, не затрагивая `443/UDP`), проверьте `nginx -t` и выполните `systemctl reload nginx`.

### Дальнейшие обновления на VPS
После любого `git push` в `main` и зелёной сборки GitHub Actions просто выполните:
```bash
/opt/patchpulse-site/update.sh
```
