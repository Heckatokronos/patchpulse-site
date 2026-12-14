"use client";

import React from "react";
import Paper from "@mui/material/Paper";
import type { PublicOverview } from "@/entities/bot";
import { MiniClashPreview } from "@/features/clash-lfg";

interface FeaturesShowcaseProps {
  overview: PublicOverview;
}

export function FeaturesShowcase({ overview }: FeaturesShowcaseProps) {
  const nextCupTitle = overview.clash[0]?.cup_title ?? "Bandle City Cup · День 1";

  return (
    <section id="features" className="band">
      <div className="wrap">
        <div className="band-head">
          <div>
            <h2>Как это помогает серверу</h2>
            <p>
              Делали под реальный вечерний онлайн: когда вышел фикс, скоро Clash, а у тиммейта сел
              микрофон.
            </p>
          </div>
        </div>

        <div className="showcase-stack">
          <Paper
            component="article"
            className="spotlight-block"
            sx={{
              bgcolor: "background.paper",
              border: "1px solid var(--pp-line)",
              borderRadius: "var(--pp-corner)",
            }}
          >
            <div>
              <div className="glyph-head">
                <div className="glyph-mark" style={{ color: "var(--pp-lol)" }}>
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <rect
                      x="2.5"
                      y="3"
                      width="15"
                      height="14"
                      rx="2.5"
                      fill="currentColor"
                      fillOpacity="0.14"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M6 7.5h8M6 10.5h8M6 13.5h5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3>Патчноуты, которые реально хочется читать</h3>
              </div>
              <p>
                Вместо полотна сырого текста из Steam бот разбивает патч на разделы и группирует
                подряд идущие правки одного героя под общим заголовком. Длинные апдейты не забивают
                экран - остаток открывается по кнопке «Подробнее».
              </p>
              <div className="muted-line">
                Для LoL можно оставить только патчи и dev-блоги, включить авто-ветки и упоминание
                роли.
              </div>
            </div>

            <div className="spotlight-media">
              <img src="/assets/patch-cover.svg" alt="Структура карточки патча" />
              <div className="spotlight-caption">
                <span>LoL · {overview.news.lol.length} в кэше</span>
                <span>Deadlock · {overview.news.deadlock.length} в кэше</span>
                <span>CS2 · {overview.news.cs2.length} в кэше</span>
              </div>
            </div>
          </Paper>

          <div className="split-duo">
            <Paper
              component="article"
              className="clash-block"
              sx={{
                bgcolor: "var(--pp-canvas)",
                border: "1px solid var(--pp-line)",
                borderRadius: "var(--pp-corner)",
              }}
            >
              <div>
                <div className="glyph-head">
                  <div className="glyph-mark" style={{ color: "var(--pp-teal)" }}>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M6 3.5h8v4.5a4 4 0 0 1-8 0V3.5Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M6 5H3.5v1.5A2.5 2.5 0 0 0 6 9M14 5h2.5v1.5A2.5 2.5 0 0 1 14 9M10 12v4M7 16h6"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <h3>Турниры Clash и сбор состава</h3>
                </div>
                <p>
                  Бот сам заводит события Discord на ближайшие кубки, двигает время при переносах и
                  напоминает перед локом. Чтобы не считать роли в чате, есть интерактивная карточка
                  /clash_lfg - нажал кнопку справа от линии, и слот твой.
                </p>
              </div>

              <MiniClashPreview cupTitle={nextCupTitle} />
            </Paper>

            <Paper
              className="utility-column"
              sx={{
                bgcolor: "background.paper",
                border: "1px solid var(--pp-line)",
                borderRadius: "var(--pp-corner)",
              }}
            >
              <div className="utility-row">
                <div className="glyph-head">
                  <div className="glyph-mark" style={{ color: "var(--pp-gold)" }}>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M3 8h3.2L10 4.5v11L6.2 12H3V8Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M13 7.5a3.8 3.8 0 0 1 0 5M15.4 5.5a6.6 6.6 0 0 1 0 9"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <h3>Голос без задержек</h3>
                </div>
                <p>
                  Пишешь в ЛС боту - он заходит в твой войс и читает фразу за секунду. Английские
                  слова сам переключает на английский голос того же пола.
                </p>
              </div>

              <div className="utility-row">
                <div className="glyph-head">
                  <div className="glyph-mark" style={{ color: "var(--pp-ok)" }}>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M10 2.5 16.5 5v4.8c0 3.7-2.6 6.4-6.5 7.7-3.9-1.3-6.5-4-6.5-7.7V5L10 2.5Z"
                        fill="currentColor"
                        fillOpacity="0.14"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m7.3 10.2 1.8 1.8 3.6-3.8"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <h3>Статус, ротация и приватность</h3>
                </div>
                <p>
                  Живой /status с кнопкой обновления и свежая /rotation. Тексты голосовых сообщений
                  нигде не записываются.
                </p>
              </div>
            </Paper>
          </div>
        </div>
      </div>
    </section>
  );
}
