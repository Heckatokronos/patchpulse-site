import type { Locale } from "@/shared/lib/i18n";

export function formatUptime(secs: number, locale: Locale = "ru"): string {
  if (secs <= 0) return locale === "ru" ? "Онлайн" : "Online";
  const days = Math.floor(secs / 86400);
  const hours = Math.floor((secs % 86400) / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  if (locale === "en") {
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${Math.max(1, mins)}m`;
  }
  if (days > 0) return `${days}д ${hours}ч`;
  if (hours > 0) return `${hours}ч ${mins}м`;
  return `${Math.max(1, mins)} мин`;
}

export function formatDateTime(unixSecs: number, locale: Locale = "ru"): string {
  try {
    return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ru-RU", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(unixSecs * 1000));
  } catch {
    return "";
  }
}

export function formatRelativeSeconds(
  unixSecs: number | null,
  locale: Locale = "ru",
  nowUnix?: number,
): string {
  if (unixSecs === null || unixSecs <= 0) {
    return locale === "en" ? "not checked yet" : "ещё не проверялось";
  }
  const refNow = nowUnix ?? Math.floor(Date.now() / 1000);
  const diff = Math.max(0, refNow - unixSecs);
  if (diff < 5) {
    return locale === "en" ? "just now" : "только что";
  }
  if (locale === "en") {
    if (diff < 60) return `${diff}s ago`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    return `${hours}h ago`;
  }
  if (diff < 60) return `${diff} сек. назад`;
  const mins = Math.floor(diff / 60);
  if (mins < 60) return `${mins} мин. назад`;
  const hours = Math.floor(mins / 60);
  return `${hours} ч. назад`;
}
