"use client";

import React, { useState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { DISCORD_INVITE_URL, Modal } from "@/shared";

export function LegalFooterLinks() {
  const [modal, setModal] = useState<"terms" | "privacy" | null>(null);

  const linkSx = {
    p: 0,
    minWidth: "auto",
    fontSize: "0.84rem",
    color: "text.secondary",
    "&:hover": { color: "text.primary", bgcolor: "transparent" },
  };

  return (
    <>
      <Stack direction="row" spacing={2.25} useFlexGap sx={{ flexWrap: "wrap" }}>
        <Button
          variant="text"
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          sx={linkSx}
        >
          Добавить в Discord
        </Button>
        <Button variant="text" onClick={() => setModal("terms")} sx={linkSx}>
          Условия использования
        </Button>
        <Button variant="text" onClick={() => setModal("privacy")} sx={linkSx}>
          Конфиденциальность
        </Button>
      </Stack>

      {modal && (
        <Modal
          title={
            modal === "terms"
              ? "Условия использования (Terms of Service)"
              : "Политика конфиденциальности (Privacy Policy)"
          }
          onClose={() => setModal(null)}
        >
          {modal === "terms" ? (
            <>
              <p>
                <strong>Дата обновления:</strong> 14 декабря 2026 г.
              </p>
              <p>
                <strong>1. Общие положения.</strong> Используя Discord-бота PatchPulse Bot, вы
                соглашаетесь с настоящими условиями.
              </p>
              <p>
                <strong>2. Назначение Бота.</strong> Бот предоставляет уведомления об обновлениях
                League of Legends, Counter-Strike 2 и Deadlock, расписании турниров Clash, статусе
                игровых серверов, а также голосовую озвучку текста (TTS).
              </p>
              <p>
                <strong>3. Ограничения.</strong> Запрещается использовать Бота для спама, обхода
                ограничений Discord или нарушения правил серверов.
              </p>
              <p>
                <strong>4. Отказ от гарантий.</strong> Бот предоставляется «как есть» (AS IS).
                Разработчик не гарантирует бесперебойную работу сторонних сервисов (Discord, Riot
                Games, Steam, синтез речи).
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Дата обновления:</strong> 14 декабря 2026 г.
              </p>
              <p>
                <strong>Идентификаторы Discord:</strong> ID серверов, каналов, ролей и пользователей
                используются исключительно для доставки уведомлений, проверки доступа к голосовым
                функциям и сохранения выбранного голоса.
              </p>
              <p>
                <strong>Сообщения TTS:</strong> обрабатываются в реальном времени и не сохраняются
                на диск и в журналы.
              </p>
              <p>
                <strong>Удаление данных:</strong> настройки сервера автоматически удаляются при
                окончательном удалении Бота с сервера.
              </p>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
