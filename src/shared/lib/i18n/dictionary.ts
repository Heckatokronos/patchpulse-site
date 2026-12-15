import { enDictionary } from "./locales/en";
import { ruDictionary } from "./locales/ru";
import type { ChangelogArchiveEntry, Dictionary, Locale } from "./types";

export type { ChangelogArchiveEntry, Dictionary };

export const DICTIONARIES: Record<Locale, Dictionary> = {
  ru: ruDictionary,
  en: enDictionary,
};
