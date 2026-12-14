export type VoiceKey = "ru-male" | "ru-female" | "en-male" | "en-female";

export const VOICE_OPTIONS: readonly { key: VoiceKey; title: string; sub: string; label: string }[] = [
  { key: "ru-male", title: "Дмитрий", sub: "Русский · мужской", label: "Дмитрий (RU)" },
  { key: "ru-female", title: "Светлана", sub: "Русский · женский", label: "Светлана (RU)" },
  { key: "en-male", title: "Christopher", sub: "English · male", label: "Christopher (EN)" },
  { key: "en-female", title: "Jenny", sub: "English · female", label: "Jenny (EN)" },
];

export function normalizeTtsText(raw: string): string {
  return raw
    .split(/\r?\n/)
    .map((line) => {
      const cleaned = line
        .replace(/<a?:([a-zA-Z0-9_]+):\d+>/g, (_, name: string) => name.replace(/_/g, " "))
        .replace(/<[@#][^>]+>/g, "");
      return cleaned
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => {
          const noQuotes = w.replace(/["«»]/g, "");
          const trimmed = noQuotes.replace(/^[(\[']+/, "");
          if (/^(https?:\/\/|www\.)/i.test(trimmed)) return "ссылка";
          return noQuotes;
        })
        .filter(Boolean)
        .join(" ");
    })
    .filter(Boolean)
    .join("\n");
}

export function resolveEffectiveVoice(voice: VoiceKey, text: string): string {
  const hasCyr = /[\u0400-\u04FF]/.test(text);
  const hasLat = /[A-Za-z]/.test(text);
  if (!hasCyr && hasLat) {
    if (voice === "ru-female") return "Jenny (авто EN · женский)";
    if (voice === "ru-male") return "Christopher (авто EN · мужской)";
  }
  if (hasCyr) {
    if (voice === "en-female") return "Светлана (авто RU · женский)";
    if (voice === "en-male") return "Дмитрий (авто RU · мужской)";
  }
  const found = VOICE_OPTIONS.find((o) => o.key === voice);
  return `${found?.label ?? voice} (выбранный)`;
}
