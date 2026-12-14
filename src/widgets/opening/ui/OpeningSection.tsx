import React from "react";
import { formatUptime, type PublicOverview } from "@/entities/bot";
import { DISCORD_INVITE_URL, DiscordIcon } from "@/shared";

interface OpeningSectionProps {
  overview: PublicOverview;
  previewSlot: React.ReactNode;
}

export function OpeningSection({ overview, previewSlot }: OpeningSectionProps) {
  const isLive = overview.source === "live";
  const sourcesOk =
    overview.bot.riot_key_ok &&
    (!overview.bot.deadlock_checked ||
      overview.bot.deadlock_rss_ok ||
      overview.bot.deadlock_steam_ok);

  return (
    <>
      <section className="opening">
        <div className="wrap opening-grid">
          <div>
            <div className="opening-tag">
              {isLive
                ? `Бот онлайн · аптайм ${formatUptime(overview.bot.uptime_secs)}`
                : "Бот для Discord · LoL / Deadlock / CS2"}
            </div>
            <h1>Патчноуты, Clash и голос без лишнего шума</h1>
            <p className="opening-copy">
              Следит за официальными обновлениями, собирает пятёрку на Clash и читает твои сообщения
              в войсе, если микрофон выключен. Без рекламы и сложной настройки.
            </p>
            <div className="opening-links">
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="action-btn action-main"
              >
                <DiscordIcon size={15} />
                Добавить в Discord
              </a>
              <a href="#commands" className="action-btn action-outline">
                Команды
              </a>
            </div>
            <div className="game-strip">
              <span className="game-chip">
                <span className="game-dot" style={{ background: "var(--pp-lol)" }} /> League of
                Legends
              </span>
              <span className="game-chip">
                <span className="game-dot" style={{ background: "var(--pp-deadlock)" }} /> Deadlock
              </span>
              <span className="game-chip">
                <span className="game-dot" style={{ background: "var(--pp-cs2)" }} />{" "}
                Counter-Strike 2
              </span>
            </div>
          </div>

          {previewSlot}
        </div>
      </section>

      <div className="wrap">
        <div className="facts-row">
          <div className="fact-item">
            <div className="fact-num">
              {isLive ? formatUptime(overview.bot.uptime_secs) : "~1.2 сек"}
            </div>
            <div className="fact-cap">
              {isLive ? "Текущий аптайм бота" : "Отклик голосовой озвучки"}
            </div>
          </div>
          <div className="fact-item">
            <div className="fact-num">{isLive ? `${overview.bot.guilds_count}` : "3 игры"}</div>
            <div className="fact-cap">{isLive ? "Активных серверов" : "Официальные ленты"}</div>
          </div>
          <div className="fact-item">
            <div className="fact-num">
              {isLive ? (sourcesOk ? "В штате" : "Есть сбой") : "11 команд"}
            </div>
            <div className="fact-cap">
              {isLive ? `Циклов опроса: ${overview.bot.poll_cycles}` : "Слэш-меню и ЛС"}
            </div>
          </div>
          <div className="fact-item">
            <div className="fact-num">Без логов TTS</div>
            <div className="fact-cap">Фразы не хранятся</div>
          </div>
        </div>
      </div>
    </>
  );
}
