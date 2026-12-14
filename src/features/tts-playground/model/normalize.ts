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

function stripUrlsForLangDetection(raw: string): string {
  return raw
    .replace(/<a?:([a-zA-Z0-9_]+):\d+>/g, (_, name: string) => name.replace(/_/g, " "))
    .replace(/<[@#][^>]+>/g, "")
    .split(/\s+/)
    .filter((w) => {
      const trimmed = w.replace(/^["«»(\[']+/, "");
      return !/^(https?:\/\/|www\.)/i.test(trimmed);
    })
    .join(" ");
}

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
  rawInput: string,
  locale: Locale,
  ttsDict: Dictionary["tts"],
): { effectiveKey: VoiceKey; label: string } {
  const langProbe = stripUrlsForLangDetection(rawInput);
  const hasCyr = /[\u0400-\u04FF]/.test(langProbe);
  const hasLat = /[A-Za-z]/.test(langProbe);
  if (!hasCyr && hasLat) {
    if (voice === "ru-female") {
      return { effectiveKey: "en-female", label: ttsDict.voiceAutoEnFemale };
    }
    if (voice === "ru-male") {
      return { effectiveKey: "en-male", label: ttsDict.voiceAutoEnMale };
    }
  }
  if (hasCyr) {
    if (voice === "en-female") {
      return { effectiveKey: "ru-female", label: ttsDict.voiceAutoRuFemale };
    }
    if (voice === "en-male") {
      return { effectiveKey: "ru-male", label: ttsDict.voiceAutoRuMale };
    }
  }
  const found = VOICE_OPTIONS.find((o) => o.key === voice);
  const label = found ? (locale === "ru" ? found.labelRu : found.labelEn) : voice;
  return { effectiveKey: voice, label: `${label} ${ttsDict.voiceSelectedSuffix}` };
}
