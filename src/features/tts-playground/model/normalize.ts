export type VoiceKey = "ru-male" | "ru-female" | "en-male" | "en-female";

export interface VoiceOption {
  key: VoiceKey;
  titleRu: string;
  titleEn: string;
  subRu: string;
  subEn: string;
  edgeId: string;
  sampleText: string;
}

export const VOICE_OPTIONS: readonly VoiceOption[] = [
  {
    key: "ru-male",
    titleRu: "Дмитрий",
    titleEn: "Dmitry",
    subRu: "Русский · мужской",
    subEn: "Russian · male",
    edgeId: "ru-RU-DmitryNeural",
    sampleText: "Привет! Я Патч Пульс, читаю сообщения в войсе.",
  },
  {
    key: "ru-female",
    titleRu: "Светлана",
    titleEn: "Svetlana",
    subRu: "Русский · женский",
    subEn: "Russian · female",
    edgeId: "ru-RU-SvetlanaNeural",
    sampleText: "Привет! Напиши мне в личку, и я озвучу в канале.",
  },
  {
    key: "en-male",
    titleRu: "Christopher",
    titleEn: "Christopher",
    subRu: "English · мужской",
    subEn: "English · male",
    edgeId: "en-US-ChristopherNeural",
    sampleText: "Hey! I'm PatchPulse, reading your messages in voice.",
  },
  {
    key: "en-female",
    titleRu: "Jenny",
    titleEn: "Jenny",
    subRu: "English · женский",
    subEn: "English · female",
    edgeId: "en-US-JennyNeural",
    sampleText: "Hi! Send me a DM and I'll speak for you in voice.",
  },
];
