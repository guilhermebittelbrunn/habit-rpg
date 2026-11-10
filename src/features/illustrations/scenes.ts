import type { ImageSourcePropType } from "react-native";
import type { QuestId } from "@/engine/types";

export const ONBOARDING_SCENE_NAMES = ["questionnaire", "health", "result", "plan"] as const;
export type OnboardingScene = (typeof ONBOARDING_SCENE_NAMES)[number];

export type SceneSource = ImageSourcePropType | null;

export const MAX_QUEST_SCENE_BYTES = 100_000;
export const MAX_ONBOARDING_SCENE_BYTES = 250_000;

// Metro only bundles images imported statically: import assets/illustrations/quests/<id>.webp and replace null.
export const QUEST_SCENES: Record<QuestId, SceneSource> = {
  water: null,
  social_media: null,
  wake_on_time: null,
  in_bed_on_time: null,
  phone_out_of_bedroom: null,
  morning_sunlight: null,
  steps: null,
  push_ups: null,
  sit_ups: null,
  strength_training: null,
  walk_run: null,
  cycling: null,
  stretching: null,
  balanced_meal: null,
  meditate: null,
  journal: null,
  breathing: null,
  gratitude: null,
  reading: null,
  focus_block: null,
  plan_day: null,
  reach_out: null,
  no_porn: null,
  no_alcohol: null,
  no_smoking: null,
  gaming_limit: null,
  environment: null,
  prepare_tomorrow: null,
  study: null,
  post_meal_walk: null,
  values_review: null,
  kindness: null,
};

export const ONBOARDING_SCENES: Record<OnboardingScene, SceneSource> = {
  questionnaire: null,
  health: null,
  result: null,
  plan: null,
};

export function pickScene<K extends string>(sources: Partial<Record<K, SceneSource>>, key: K): SceneSource {
  return sources[key] ?? null;
}

export function questScene(id: QuestId): SceneSource {
  return pickScene(QUEST_SCENES, id);
}

export function onboardingScene(name: OnboardingScene): SceneSource {
  return pickScene(ONBOARDING_SCENES, name);
}
