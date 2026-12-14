export function formatUptime(secs: number): string {
  if (secs <= 0) return "Онлайн";
  const days = Math.floor(secs / 86400);
  const hours = Math.floor((secs % 86400) / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  if (days > 0) return `${days}д ${hours}ч`;
  if (hours > 0) return `${hours}ч ${mins}м`;
  return `${Math.max(1, mins)} мин`;
}

export function formatDateTimeRu(unixSecs: number): string {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(unixSecs * 1000));
  } catch {
    return "";
  }
}

export function formatRelativeSeconds(unixSecs: number | null): string {
  if (!unixSecs) return "только что";
  const diff = Math.max(1, Math.floor(Date.now() / 1000) - unixSecs);
  if (diff < 60) return `${diff} сек. назад`;
  const mins = Math.floor(diff / 60);
  if (mins < 60) return `${mins} мин. назад`;
  const hours = Math.floor(mins / 60);
  return `${hours} ч. назад`;
}
