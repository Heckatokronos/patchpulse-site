export type CommandCategory = "all" | "games" | "clash" | "tts" | "admin";

export interface BotCommand {
  name: string;
  cat: Exclude<CommandCategory, "all">;
  role: string;
  desc: string;
}

export const COMMAND_FILTERS: readonly { key: CommandCategory; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "games", label: "Игры" },
  { key: "clash", label: "Clash" },
  { key: "tts", label: "Голос" },
  { key: "admin", label: "Админ" },
];

export const BOT_COMMANDS: readonly BotCommand[] = [
  {
    name: "/setup",
    cat: "admin",
    role: "Админ",
    desc: "Привязка каналов LoL, Deadlock и CS2, войса Clash, ролей и фильтра новостей.",
  },
  {
    name: "/news",
    cat: "admin",
    role: "Админ",
    desc: "Ручная проверка или перевыгрузка последних новостей по выбранной игре.",
  },
  {
    name: "/health",
    cat: "admin",
    role: "Админ",
    desc: "Аптайм, доступность источников и кнопка обновления в приватном ответе.",
  },
  {
    name: "/status",
    cat: "games",
    role: "Всем",
    desc: "Статус серверов League of Legends со ссылкой на Riot Status.",
  },
  {
    name: "/rotation",
    cat: "games",
    role: "Всем",
    desc: "Бесплатные чемпионы недели в LoL - основной пул и пул для новичков.",
  },
  {
    name: "/clash",
    cat: "clash",
    role: "Всем",
    desc: "Ближайшие турниры Clash с автоматическим переводом времени в твой часовой пояс.",
  },
  {
    name: "/clash_lfg",
    cat: "clash",
    role: "Сервер",
    desc: "Карточка сбора пятёрки по ролям Top, Jungle, Mid, Bot и Support.",
  },
  {
    name: "/say",
    cat: "tts",
    role: "Сервер",
    desc: "Зачитать фразу в твоём текущем голосовом канале.",
  },
  {
    name: "/voice",
    cat: "tts",
    role: "Всем",
    desc: "Выбор персонального голоса: Дмитрий, Светлана, Christopher или Jenny.",
  },
  {
    name: "/stop",
    cat: "tts",
    role: "Всем",
    desc: "Сразу прервать текущую озвучку и очистить очередь.",
  },
  {
    name: "/leave",
    cat: "tts",
    role: "Сервер",
    desc: "Отключить бота от голосового канала.",
  },
];
