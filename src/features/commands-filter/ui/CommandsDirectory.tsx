"use client";

import React, { useState } from "react";
import { BOT_COMMANDS, COMMAND_FILTERS, type CommandCategory } from "../model/commands";

export function CommandsDirectory() {
  const [cat, setCat] = useState<CommandCategory>("all");
  const visible = cat === "all" ? BOT_COMMANDS : BOT_COMMANDS.filter((c) => c.cat === cat);

  return (
    <>
      <div className="band-head">
        <div>
          <h2>Команды</h2>
          <p>11 slash-команд в меню Discord и прямая озвучка через личные сообщения.</p>
        </div>
        <div className="filter-tabs">
          {COMMAND_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`filter-tab ${cat === f.key ? "active" : ""}`}
              onClick={() => setCat(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="cmd-table">
        {visible.map((c) => (
          <div className="cmd-row" key={c.name}>
            <span className="cmd-name">{c.name}</span>
            <span className={`cmd-role ${c.role === "Админ" ? "admin" : ""}`}>{c.role}</span>
            <span className="cmd-desc">{c.desc}</span>
          </div>
        ))}
      </div>
    </>
  );
}
