"use client";

import React from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

const ARCHIVE_ENTRIES = [
  {
    date: "13 дек 2026",
    cat: "Интерфейс",
    title: "Интерактивные карточки и сохранность /clash_lfg",
    summary:
      "Перешли на модульный формат карточек Discord: у каждой роли в Clash своя кнопка прямо в строке, а составы переживают перезапуск бота.",
    details:
      "В /status и /health добавили кнопку «Обновить», чтобы не плодить новые сообщения при повторной проверке.",
  },
  {
    date: "12 дек 2026",
    cat: "Голос · TTS",
    title: "Старт речи за ~1.2 секунды вместо 10+",
    summary:
      "Убрали долгую сетевую паузу перед началом озвучки и случайную смену голоса в середине длинных фраз.",
    details:
      "Перевели вывод в чистый моно-режим с высоким битрейтом речи - реплики в очереди больше не обрываются.",
  },
  {
    date: "12 дек 2026",
    cat: "Релиз 0.6.0",
    title: "Новая схема ротации LoL и раздельный сброс новостей",
    summary:
      "Починили отображение бесплатных чемпионов после смены формата Riot (основной пул + пул для новичков).",
    details:
      "Добавили защиту от дублей и возможность перевыгрузить ленту одной конкретной игры, не трогая остальные каналы.",
  },
];

export function ChangelogSection() {
  return (
    <section id="blog" className="band">
      <div className="wrap">
        <div className="band-head">
          <div>
            <h2>Журнал обновлений</h2>
            <p>Что поменялось в последних релизах.</p>
          </div>
        </div>

        <Paper
          component="article"
          className="latest-note"
          sx={{
            bgcolor: "background.paper",
            border: "1px solid var(--pp-line)",
            borderRadius: "var(--pp-corner)",
          }}
        >
          <div className="latest-meta">
            <span className="latest-date">13 дек 2026</span>
            <span className="latest-tag">Последнее · Патчноуты</span>
          </div>
          <h3>Группировка изменений по героям в новостях Steam</h3>
          <p>
            Раньше мелкие патчи Deadlock и CS2 приходили плотной стеной строчек с точками. Теперь
            разделы выделяются заголовками, а если подряд идёт 2 и больше правки одного героя или
            карты - они собираются в один аккуратный блок.
          </p>
          <p>
            При обрезке длинного списка висячие заголовки больше не остаются внизу, а вместо голого
            многоточия появляется короткая подсказка про кнопку «Подробнее».
          </p>
        </Paper>

        <div className="archive-list">
          {ARCHIVE_ENTRIES.map((entry) => (
            <article className="archive-item" key={entry.title}>
              <div className="archive-meta">
                <span className="archive-date">{entry.date}</span>
                <span className="archive-cat">{entry.cat}</span>
              </div>
              <div className="archive-body">
                <h4>{entry.title}</h4>
                <p>{entry.summary}</p>
                <Accordion sx={{ mt: 0.75 }}>
                  <AccordionSummary
                    sx={{
                      p: 0,
                      minHeight: "auto",
                      "& .MuiAccordionSummary-content": { my: 0.25 },
                    }}
                  >
                    <Typography
                      component="span"
                      sx={{ fontSize: "0.82rem", fontWeight: 500, color: "primary.main" }}
                    >
                      Детали →
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 0, pt: 0.75 }}>
                    <div className="archive-extra">{entry.details}</div>
                  </AccordionDetails>
                </Accordion>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
