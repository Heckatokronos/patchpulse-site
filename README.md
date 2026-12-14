# PatchPulse Site (Next.js 15 SSR · FSD)

Серверный (SSR) сайт-витрина для Discord-бота **PatchPulse** с живым read-only предпросмотром реальных данных бота (патчи LoL / Deadlock / CS2, статус серверов, ротация чемпионов, расписание Clash и аптайм) и клиентскими песочницами `/clash_lfg` и TTS.

## Архитектура (Feature-Sliced Design)
```text
src/
├── app/                     # Next.js App Router (layout, page, globals.css, /api/live)
├── views/home/              # Композиция главной страницы
├── widgets/                 # Самостоятельные секции (header, opening, discord-preview, features-showcase, tts-section, commands-section, changelog, install-section, footer)
├── features/                # Интеракции (clash-lfg, tts-playground, commands-filter, invite-copy, legal-modal)
├── entities/                # Доменные сущности (bot: types/format/server API; news: SafeMarkdown/meta)
└── shared/                  # Общие примитивы (config, sanitize, rate-limit, Modal, DiscordIcon)
```

## Безопасность
- **Изоляция API бота:** Rust-бот слушает строго `127.0.0.1:8766`, принимает только `GET` и проверяет `X-Internal-Token` в постоянном времени.
- **Ноль утечек приватных данных:** в API попадают только публичные кэшированные снимки (без Discord ID, `state.json`, ключей и текстов TTS).
- **Ноль XSS / инъекций:** `SafeMarkdown` рендерит текст патчноутов строго через React-узлы без `dangerouslySetInnerHTML`, ссылки проверяются на `http:`/`https:`, обложки ограничены белым списком CDN Riot и Steam.
- **Защита от спама и DDoS:** Next.js кэширует снимок бота в памяти (TTL 30 сек) с дедупликацией параллельных запросов; `/api/live` дополнительно защищён per-IP rate-limiter'ом и строгими заголовками (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).

## Первичная установка на VPS (Ubuntu + Nginx + systemd)

Сборка Next.js происходит в **GitHub Actions** (`.github/workflows/deploy.yml`) и публикуется в релиз `latest` архивом `patchpulse-site.tar.gz` + `.sha256` - на VPS нужен только **Node.js 22 LTS** (без сборки на сервере!).

### 1. Включить локальный API в Rust-боте
```bash
TOKEN=$(openssl rand -hex 32)
echo "WEB_API_BIND=127.0.0.1:8766" >> /opt/patchpulse-bot/.env
echo "WEB_API_TOKEN=$TOKEN" >> /opt/patchpulse-bot/.env
chmod 600 /opt/patchpulse-bot/.env
systemctl restart patchpulse
```

### 2. Подготовить `/opt/patchpulse-site` на VPS
```bash
mkdir -p /opt/patchpulse-site/releases

cat <<EOF > /opt/patchpulse-site/.env
BOT_API_URL=http://127.0.0.1:8766
BOT_API_TOKEN=$TOKEN
BOT_CACHE_TTL_SECS=30
EOF
chmod 600 /opt/patchpulse-site/.env

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/update.sh \
  -o /opt/patchpulse-site/update.sh
chmod +x /opt/patchpulse-site/update.sh

curl -fsSL https://raw.githubusercontent.com/Heckatokronos/patchpulse-site/main/deploy/patchpulse-site.service \
  -o /etc/systemd/system/patchpulse-site.service
systemctl daemon-reload
systemctl enable patchpulse-site
```

### 3. Скачать первый релиз и запустить сайт
```bash
/opt/patchpulse-site/update.sh
```

Затем обновите конфиг сайта в `/etc/nginx/sites-available/` по примеру `deploy/nginx-slatejournal.conf`, проверьте `nginx -t` и выполните `systemctl reload nginx`.

### Дальнейшие обновления на VPS (как у бота!)
После любого `git push` в `main` и зелёной сборки GitHub Actions просто выполните на VPS:
```bash
/opt/patchpulse-site/update.sh
```
