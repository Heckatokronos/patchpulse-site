#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="/opt/patchpulse-site"
COMPOSE_FILE="${BASE_DIR}/docker-compose.yml"
ENV_FILE="${BASE_DIR}/.env"
export IMAGE_TAG="${1:-latest}"

echo "[patchpulse-site] Скачиваем Docker-образ (тег: ${IMAGE_TAG}) из GHCR..."
docker compose -f "$COMPOSE_FILE" pull

echo "[patchpulse-site] Перезапускаем контейнер patchpulse-site..."
docker compose -f "$COMPOSE_FILE" up -d --remove-orphans

echo "[patchpulse-site] Проверяем готовность http://127.0.0.1:3000/api/live?locale=en..."
BODY=""
OK=0
for i in 1 2 3 4 5 6 7 8; do
  if BODY="$(curl -fsS --max-time 3 'http://127.0.0.1:3000/api/live?locale=en' 2>/dev/null)"; then
    OK=1
    break
  fi
  sleep 1
done

if [ "$OK" -ne 1 ]; then
  echo "[patchpulse-site] Ошибка: сервис не ответил на http://127.0.0.1:3000/api/live"
  docker logs --tail 40 patchpulse-site || true
  exit 1
fi

# Если в .env задан BOT_API_TOKEN (не демо-режим), проверяем реальную интеграцию с ботом
BOT_TOKEN=""
if [ -f "$ENV_FILE" ]; then
  BOT_TOKEN="$(grep -E '^BOT_API_TOKEN=' "$ENV_FILE" | head -n1 | cut -d= -f2- | tr -d '[:space:]' || true)"
fi

if [ -n "$BOT_TOKEN" ] && [ "$BOT_TOKEN" != "replace_with_long_random_token_matching_bot_env" ]; then
  if ! printf '%s' "$BODY" | grep -q '"source":"live"' || printf '%s' "$BODY" | grep -q '"stale":true'; then
    echo "[patchpulse-site] Ошибка: процесс запущен, но интеграция с локальным API бота не подтверждена (fallback/stale)."
    docker logs --tail 40 patchpulse-site || true
    exit 1
  fi
fi

echo "[patchpulse-site] Обновление успешно! (Старые локальные образы сохранены для отката.)"
docker ps --filter "name=patchpulse-site" --format "table {{.Names}}\t{{.Status}}\t{{.Image}}"
