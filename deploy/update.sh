#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="/opt/patchpulse-site"
COMPOSE_FILE="${BASE_DIR}/docker-compose.yml"

echo "[patchpulse-site] Скачиваем свежий Docker-образ из GHCR..."
docker compose -f "$COMPOSE_FILE" pull

echo "[patchpulse-site] Перезапускаем контейнер patchpulse-site..."
docker compose -f "$COMPOSE_FILE" up -d --remove-orphans

echo "[patchpulse-site] Проверяем готовность http://127.0.0.1:3000/api/live..."
OK=0
for i in 1 2 3 4 5 6 7 8; do
  if curl -fsS http://127.0.0.1:3000/api/live >/dev/null 2>&1; then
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

echo "[patchpulse-site] Чистим неиспользуемые старые слои образов..."
docker image prune -f >/dev/null 2>&1 || true

echo "[patchpulse-site] Обновление успешно!"
docker ps --filter "name=patchpulse-site" --format "table {{.Names}}\t{{.Status}}\t{{.Image}}"
