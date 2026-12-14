import type { Dictionary, Locale } from "@/shared/lib/i18n";

export type VoiceKey = "ru-male" | "ru-female" | "en-male" | "en-female";

export interface VoiceOption {
  key: VoiceKey;
  titleRu: string;
  titleEn: string;
  subRu: string;
  subEn: string;
  labelRu: string;
  labelEn: string;
}

export const VOICE_OPTIONS: readonly VoiceOption[] = [
  {
    key: "ru-male",
    titleRu: "Дмитрий",
    titleEn: "Dmitry",
    subRu: "Русский · мужской",
    subEn: "Russian · male",
    labelRu: "Дмитрий (RU)",
    labelEn: "Dmitry (RU)",
  },
  {
    key: "ru-female",
    titleRu: "Светлана",
    titleEn: "Svetlana",
    subRu: "Русский · женский",
    subEn: "Russian · female",
    labelRu: "Светлана (RU)",
    labelEn: "Svetlana (RU)",
  },
  {
    key: "en-male",
    titleRu: "Christopher",
    titleEn: "Christopher",
    subRu: "English · мужской",
    subEn: "English · male",
    labelRu: "Christopher (EN)",
    labelEn: "Christopher (EN)",
  },
  {
    key: "en-female",
    titleRu: "Jenny",
    titleEn: "Jenny",
    subRu: "English · женский",
    subEn: "English · female",
    labelRu: "Jenny (EN)",
    labelEn: "Jenny (EN)",
  },
];

export function normalizeTtsText(raw: string, linkWord = "ссылка"): string {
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
          if (/^(https?:\/\/|www\.)/i.test(trimmed)) return linkWord;
          return noQuotes;
        })
        .filter(Boolean)
        .join(" ");
    })
    .filter(Boolean)
    .join("\n");
}

export function resolveEffectiveVoice(
  voice: VoiceKey,
  text: string,
  locale: Locale,
  ttsDict: Dictionary["tts"],
): string {
  const hasCyr = /[\u0400-\u04FF]/.test(text);
  const hasLat = /[A-Za-z]/.test(text);
  if (!hasCyr && hasLat) {
    if (voice === "ru-female") return ttsDict.voiceAutoEnFemale;
    if (voice === "ru-male") return ttsDict.voiceAutoEnMale;
  }
  if (hasCyr) {
    if (voice === "en-female") return ttsDict.voiceAutoRuFemale;
    if (voice === "en-male") return ttsDict.voiceAutoRuMale;
  }
  const found = VOICE_OPTIONS.find((o) => o.key === voice);
  const label = found ? (locale === "ru" ? found.labelRu : found.labelEn) : voice;
  return `${label} ${ttsDict.voiceSelectedSuffix}`;
}
