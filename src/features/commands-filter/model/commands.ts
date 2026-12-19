export type CommandCategory = "all" | "games" | "clash" | "tts" | "admin";
export type CommandRoleKey = "admin" | "all" | "server";

export interface BotCommand {
  name: string;
  cat: Exclude<CommandCategory, "all">;
  roleKey: CommandRoleKey;
}

export const COMMAND_FILTER_KEYS: readonly CommandCategory[] = [
  "all",
  "games",
  "clash",
  "tts",
  "admin",
];

export const BOT_COMMANDS: readonly BotCommand[] = [
  { name: "/setup", cat: "admin", roleKey: "admin" },
  { name: "/game", cat: "admin", roleKey: "admin" },
  { name: "/language", cat: "admin", roleKey: "admin" },
  { name: "/news", cat: "admin", roleKey: "admin" },
  { name: "/health", cat: "admin", roleKey: "admin" },
  { name: "/status", cat: "games", roleKey: "all" },
  { name: "/rotation", cat: "games", roleKey: "all" },
  { name: "/profile", cat: "games", roleKey: "all" },
  { name: "/clash", cat: "clash", roleKey: "all" },
  { name: "/clash_lfg", cat: "clash", roleKey: "server" },
  { name: "/say", cat: "tts", roleKey: "server" },
  { name: "/voice", cat: "tts", roleKey: "all" },
  { name: "/stop", cat: "tts", roleKey: "all" },
  { name: "/leave", cat: "tts", roleKey: "server" },
];
