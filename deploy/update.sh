#!/usr/bin/env bash
set -euo pipefail

REPO="Heckatokronos/patchpulse-site"
BASE_DIR="/opt/patchpulse-site"
SERVICE_NAME="patchpulse-site"
ARCHIVE_URL="https://github.com/${REPO}/releases/download/latest/patchpulse-site.tar.gz"
SHA_URL="https://github.com/${REPO}/releases/download/latest/patchpulse-site.tar.gz.sha256"

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

echo "[patchpulse-site] Скачиваем последний релиз..."
curl -fsSL "$ARCHIVE_URL" -o "$TMP_DIR/patchpulse-site.tar.gz"
curl -fsSL "$SHA_URL" -o "$TMP_DIR/patchpulse-site.tar.gz.sha256"

echo "[patchpulse-site] Проверяем контрольную сумму SHA-256..."
(cd "$TMP_DIR" && sha256sum -c patchpulse-site.tar.gz.sha256)

TS="$(date +%Y%m%d%H%M%S)"
NEW_REL="${BASE_DIR}/releases/${TS}"
mkdir -p "$NEW_REL"
tar -xzf "$TMP_DIR/patchpulse-site.tar.gz" -C "$NEW_REL"

echo "[patchpulse-site] Переключаем симлинк current -> ${NEW_REL}..."
ln -sfn "$NEW_REL" "${BASE_DIR}/current"

echo "[patchpulse-site] Перезапускаем systemd-сервис ${SERVICE_NAME}..."
systemctl restart "$SERVICE_NAME"

# Ждём готовности локального сервера
for i in 1 2 3 4 5; do
  if curl -fsS http://127.0.0.1:3000/api/live >/dev/null 2>&1; then
    echo "[patchpulse-site] Обновление успешно: http://127.0.0.1:3000/api/live отвечает 200 OK"
    break
  fi
  sleep 1
done

# Храним только 3 последних релиза, остальные чистим
if [ -d "${BASE_DIR}/releases" ]; then
  ls -1dt "${BASE_DIR}/releases"/* 2>/dev/null | tail -n +4 | xargs -r rm -rf
fi
