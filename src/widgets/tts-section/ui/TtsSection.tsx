import React from "react";
import { TtsVoiceLab } from "@/features/tts-playground";

export function TtsSection() {
  return (
    <section id="tts" className="band">
      <div className="wrap">
        <div className="band-head">
          <div>
            <h2>Как работает озвучка</h2>
            <p>Никакого спама в текстовых каналах - переписка с ботом идёт в личке.</p>
          </div>
        </div>

        <div className="tts-layout">
          <ol className="tts-steps">
            <li>
              <h4>1. Напиши в ЛС или вызови /say</h4>
              <p>Главное - уже сидеть в голосовом канале на сервере, где добавлен бот.</p>
            </li>
            <li>
              <h4>2. Текст чистится сам</h4>
              <p>
                Длинные ссылки заменяются коротким «ссылка», теги упоминаний исчезают, а названия
                кастомных эмодзи читаются вслух.
              </p>
            </li>
            <li>
              <h4>3. Автоподбор языка</h4>
              <p>
                Стоит Светлана, а ты написал «push mid»? Фразу прочитает Jenny, а русскую реплику
                снова озвучит Светлана.
              </p>
            </li>
            <li>
              <h4>4. Очередь и тишина</h4>
              <p>
                Несколько сообщений подряд не перебивают друг друга. Команда /stop обрывает речь
                мгновенно, а из пустой комнаты бот выходит сам.
              </p>
            </li>
          </ol>

          <TtsVoiceLab />
        </div>
      </div>
    </section>
  );
}
