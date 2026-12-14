import React from "react";
import { CopyInviteButton } from "@/features/invite-copy";
import { DISCORD_INVITE_URL } from "@/shared";

export function InstallSection() {
  return (
    <section id="install" className="band">
      <div className="wrap">
        <div className="install-panel">
          <div>
            <h2
              style={{
                fontSize: "clamp(1.35rem, 2.2vw, 1.7rem)",
                fontWeight: 600,
                letterSpacing: "-0.025em",
                marginBottom: 8,
              }}
            >
              Добавить на свой сервер
            </h2>
            <p style={{ fontSize: "0.92rem", color: "var(--pp-ink-soft)" }}>
              Веб-панель не нужна - вся настройка занимает минуту прямо в Discord.
            </p>
            <ol className="install-steps">
              <li>
                <span className="install-num">01</span>
                <span>Открой ссылку справа и выбери нужный сервер.</span>
              </li>
              <li>
                <span className="install-num">02</span>
                <span>
                  Укажи каналы для игр и Clash одной командой <strong>/setup</strong>.
                </span>
              </li>
              <li>
                <span className="install-num">03</span>
                <span>
                  Зайди в голосовой канал и напиши боту в ЛС - озвучка заработает сразу.
                </span>
              </li>
            </ol>
          </div>

          <div className="invite-card">
            <div className="invite-head">
              <div className="invite-avatar">
                <img src="/assets/logo.svg" alt="PatchPulse" />
              </div>
              <div>
                <div className="invite-name">
                  <strong>Patch Pulse</strong>
                  <span className="bot-badge">БОТ</span>
                </div>
                <div className="invite-sub">Официальная авторизация Discord</div>
              </div>
            </div>

            <ul className="invite-perms">
              <li>
                <span className="perm-ok">✓</span> Отправка карточек новостей и веток обсуждения
              </li>
              <li>
                <span className="perm-ok">✓</span> Создание и обновление событий Clash
              </li>
              <li>
                <span className="perm-ok">✓</span> Вход и воспроизведение речи в голосовых каналах
              </li>
            </ul>

            <div className="invite-actions">
              <a
                className="action-btn action-discord"
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Добавить на сервер ↗
              </a>
              <CopyInviteButton />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
