export type ArchetypeId =
  | "chiyao"
  | "xuanheng"
  | "qingming"
  | "baiyuan"
  | "zichen"
  | "moshu";

export type ExperienceStage =
  | "hero"
  | "identity"
  | "question"
  | "divination"
  | "result";

export type EffectsTier = "cinematic" | "reduced" | "static";

export interface Archetype {
  id: ArchetypeId;
  name: string;
  epithet: string;
  theme: string;
  keywords: [string, string, string];
  gift: string;
  shadow: string;
  oracle: string;
  action: string;
  accent: string;
  glow: string;
  emblem: string;
}

export interface AnswerOption {
  id: string;
  label: string;
  detail: string;
  weights: Partial<Record<ArchetypeId, number>>;
}

export interface DestinyQuestion {
  id: string;
  eyebrow: string;
  prompt: string;
  options: [AnswerOption, AnswerOption, AnswerOption];
}
