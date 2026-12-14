import React from "react";
import { DISCORD_INVITE_URL, DiscordIcon } from "@/shared";

interface SiteHeaderProps {
  version: string;
}

export function SiteHeader({ version }: SiteHeaderProps) {
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <a href="#top" className="brand">
          <span className="brand-logo">
            <img src="/assets/logo.svg" alt="PatchPulse" />
          </span>
          <span>PatchPulse</span>
          <span className="ver-label">{version}</span>
        </a>
        <nav className="nav" aria-label="Навигация">
          <a href="#features">Функции</a>
          <a href="#tts">Озвучка</a>
          <a href="#commands">Команды</a>
          <a href="#blog">Обновления</a>
          <a href="#install">Установка</a>
        </nav>
        <a
          className="action-btn action-main action-sm"
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <DiscordIcon size={14} />
          Добавить бота
        </a>
      </div>
    </header>
  );
}
