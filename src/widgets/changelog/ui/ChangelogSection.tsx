import React from "react";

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

        <article className="latest-note">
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
        </article>

        <div className="archive-list">
          <article className="archive-item">
            <div className="archive-meta">
              <span className="archive-date">13 дек 2026</span>
              <span className="archive-cat">Интерфейс</span>
            </div>
            <div className="archive-body">
              <h4>Интерактивные карточки и сохранность /clash_lfg</h4>
              <p>
                Перешли на модульный формат карточек Discord: у каждой роли в Clash своя кнопка
                прямо в строке, а составы переживают перезапуск бота.
              </p>
              <details className="archive-more">
                <summary>Детали →</summary>
                <div className="archive-extra">
                  В /status и /health добавили кнопку «Обновить», чтобы не плодить новые сообщения
                  при повторной проверке.
                </div>
              </details>
            </div>
          </article>

          <article className="archive-item">
            <div className="archive-meta">
              <span className="archive-date">12 дек 2026</span>
              <span className="archive-cat">Голос · TTS</span>
            </div>
            <div className="archive-body">
              <h4>Старт речи за ~1.2 секунды вместо 10+</h4>
              <p>
                Убрали долгую сетевую паузу перед началом озвучки и случайную смену голоса в
                середине длинных фраз.
              </p>
              <details className="archive-more">
                <summary>Детали →</summary>
                <div className="archive-extra">
                  Перевели вывод в чистый моно-режим с высоким битрейтом речи - реплики в очереди
                  больше не обрываются.
                </div>
              </details>
            </div>
          </article>

          <article className="archive-item">
            <div className="archive-meta">
              <span className="archive-date">12 дек 2026</span>
              <span className="archive-cat">Релиз 0.6.0</span>
            </div>
            <div className="archive-body">
              <h4>Новая схема ротации LoL и раздельный сброс новостей</h4>
              <p>
                Починили отображение бесплатных чемпионов после смены формата Riot (основной пул +
                пул для новичков).
              </p>
              <details className="archive-more">
                <summary>Детали →</summary>
                <div className="archive-extra">
                  Добавили защиту от дублей и возможность перевыгрузить ленту одной конкретной игры,
                  не трогая остальные каналы.
                </div>
              </details>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
