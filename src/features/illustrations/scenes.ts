import type { ImageSourcePropType } from "react-native";
import type { Energy, QuestId, StreakContract } from "@/engine/types";
import type { LevelTier } from "@/engine/xp";
import type { ImageCrop } from "@/ui/components/CroppedImage";
import type { SceneFocus } from "@/ui/sceneFrame";
import allDoneArt from "../../../assets/illustrations/extras/all_done.webp";
import avatarArt from "../../../assets/illustrations/extras/avatar.webp";
import celebrationArt from "../../../assets/illustrations/extras/celebration.webp";
import challengerArt from "../../../assets/illustrations/extras/challenger.webp";
import characterSheetArt from "../../../assets/illustrations/extras/character_sheet.webp";
import cycleEndArt from "../../../assets/illustrations/extras/cycle_end.webp";
import disciplinedArt from "../../../assets/illustrations/extras/disciplined.webp";
import energyHighArt from "../../../assets/illustrations/extras/energy_high.webp";
import energyLowArt from "../../../assets/illustrations/extras/energy_low.webp";
import energyNormalArt from "../../../assets/illustrations/extras/energy_normal.webp";
import fighterArt from "../../../assets/illustrations/extras/fighter.webp";
import hardDayArt from "../../../assets/illustrations/extras/hard_day.webp";
import optimizerArt from "../../../assets/illustrations/extras/optimizer.webp";
import phaseBuildingArt from "../../../assets/illustrations/extras/phase_building.webp";
import phaseFoundationArt from "../../../assets/illustrations/extras/phase_foundation.webp";
import rebuilderArt from "../../../assets/illustrations/extras/rebuilder.webp";
import rescueArt from "../../../assets/illustrations/extras/rescue.webp";
import reviewIntroArt from "../../../assets/illustrations/extras/review_intro.webp";
import seekerArt from "../../../assets/illustrations/extras/seeker.webp";
import starterArt from "../../../assets/illustrations/extras/starter.webp";
import streak7Art from "../../../assets/illustrations/extras/streak_7.webp";
import streak14Art from "../../../assets/illustrations/extras/streak_14.webp";
import streak30Art from "../../../assets/illustrations/extras/streak_30.webp";
import streak50Art from "../../../assets/illustrations/extras/streak_50.webp";
import striverArt from "../../../assets/illustrations/extras/striver.webp";
import tier1Art from "../../../assets/illustrations/extras/tier_1.webp";
import tier2Art from "../../../assets/illustrations/extras/tier_2.webp";
import tier3Art from "../../../assets/illustrations/extras/tier_3.webp";
import tier4Art from "../../../assets/illustrations/extras/tier_4.webp";
import healthBackdrop from "../../../assets/illustrations/onboarding/health.webp";
import planBackdrop from "../../../assets/illustrations/onboarding/plan.webp";
import questionnaireBackdrop from "../../../assets/illustrations/onboarding/questionnaire.webp";
import resultBackdrop from "../../../assets/illustrations/onboarding/result.webp";
import welcomeBackdrop from "../../../assets/illustrations/onboarding/welcome.webp";
import balancedMealScene from "../../../assets/illustrations/quests/balanced_meal.webp";
import breathingScene from "../../../assets/illustrations/quests/breathing.webp";
import cyclingScene from "../../../assets/illustrations/quests/cycling.webp";
import environmentScene from "../../../assets/illustrations/quests/environment.webp";
import focusBlockScene from "../../../assets/illustrations/quests/focus_block.webp";
import gamingLimitScene from "../../../assets/illustrations/quests/gaming_limit.webp";
import gratitudeScene from "../../../assets/illustrations/quests/gratitude.webp";
import inBedOnTimeScene from "../../../assets/illustrations/quests/in_bed_on_time.webp";
import journalScene from "../../../assets/illustrations/quests/journal.webp";
import kindnessScene from "../../../assets/illustrations/quests/kindness.webp";
import meditateScene from "../../../assets/illustrations/quests/meditate.webp";
import morningSunlightScene from "../../../assets/illustrations/quests/morning_sunlight.webp";
import noAlcoholScene from "../../../assets/illustrations/quests/no_alcohol.webp";
import noPornScene from "../../../assets/illustrations/quests/no_porn.webp";
import noSmokingScene from "../../../assets/illustrations/quests/no_smoking.webp";
import phoneOutOfBedroomScene from "../../../assets/illustrations/quests/phone_out_of_bedroom.webp";
import planDayScene from "../../../assets/illustrations/quests/plan_day.webp";
import postMealWalkScene from "../../../assets/illustrations/quests/post_meal_walk.webp";
import prepareTomorrowScene from "../../../assets/illustrations/quests/prepare_tomorrow.webp";
import pushUpsScene from "../../../assets/illustrations/quests/push_ups.webp";
import reachOutScene from "../../../assets/illustrations/quests/reach_out.webp";
import readingScene from "../../../assets/illustrations/quests/reading.webp";
import sitUpsScene from "../../../assets/illustrations/quests/sit_ups.webp";
import socialMediaScene from "../../../assets/illustrations/quests/social_media.webp";
import stepsScene from "../../../assets/illustrations/quests/steps.webp";
import strengthTrainingScene from "../../../assets/illustrations/quests/strength_training.webp";
import stretchingScene from "../../../assets/illustrations/quests/stretching.webp";
import studyScene from "../../../assets/illustrations/quests/study.webp";
import valuesReviewScene from "../../../assets/illustrations/quests/values_review.webp";
import wakeOnTimeScene from "../../../assets/illustrations/quests/wake_on_time.webp";
import walkRunScene from "../../../assets/illustrations/quests/walk_run.webp";
import waterScene from "../../../assets/illustrations/quests/water.webp";

export const ONBOARDING_SCENE_NAMES = ["welcome", "questionnaire", "health", "result", "plan"] as const;
export type OnboardingScene = (typeof ONBOARDING_SCENE_NAMES)[number];

export type SceneSource = ImageSourcePropType | null;

export const MAX_QUEST_SCENE_BYTES = 100_000;
export const MAX_ONBOARDING_SCENE_BYTES = 250_000;
export const MAX_EXTRA_ART_BYTES = 100_000;

export const EXTRA_ART_NAMES = [
  "celebration",
  "character_sheet",
  "tier_1",
  "tier_2",
  "tier_3",
  "tier_4",
  "hard_day",
  "rescue",
  "all_done",
  "review_intro",
  "energy_low",
  "energy_normal",
  "energy_high",
  "avatar",
  "rebuilder",
  "starter",
  "fighter",
  "striver",
  "disciplined",
  "optimizer",
  "seeker",
  "challenger",
  "streak_7",
  "streak_14",
  "streak_30",
  "streak_50",
  "phase_foundation",
  "phase_building",
  "phase_consolidation",
  "cycle_end",
] as const;
export type ExtraArt = (typeof EXTRA_ART_NAMES)[number];

// Metro only bundles images imported statically, so every scene needs its own import.
export const QUEST_SCENES: Record<QuestId, SceneSource> = {
  water: waterScene,
  social_media: socialMediaScene,
  wake_on_time: wakeOnTimeScene,
  in_bed_on_time: inBedOnTimeScene,
  phone_out_of_bedroom: phoneOutOfBedroomScene,
  morning_sunlight: morningSunlightScene,
  steps: stepsScene,
  push_ups: pushUpsScene,
  sit_ups: sitUpsScene,
  strength_training: strengthTrainingScene,
  walk_run: walkRunScene,
  cycling: cyclingScene,
  stretching: stretchingScene,
  balanced_meal: balancedMealScene,
  meditate: meditateScene,
  journal: journalScene,
  breathing: breathingScene,
  gratitude: gratitudeScene,
  reading: readingScene,
  focus_block: focusBlockScene,
  plan_day: planDayScene,
  reach_out: reachOutScene,
  no_porn: noPornScene,
  no_alcohol: noAlcoholScene,
  no_smoking: noSmokingScene,
  gaming_limit: gamingLimitScene,
  environment: environmentScene,
  prepare_tomorrow: prepareTomorrowScene,
  study: studyScene,
  post_meal_walk: postMealWalkScene,
  values_review: valuesReviewScene,
  kindness: kindnessScene,
  treadmill: null,
};

export const DEFAULT_SCENE_FOCUS: SceneFocus = { x: 0.5, y: 0.3 };

/** Where each scene keeps the character in view when the card crops it. */
export const QUEST_SCENE_FOCUS: Record<QuestId, SceneFocus> = {
  water: { x: 0.5, y: 0.3 },
  social_media: DEFAULT_SCENE_FOCUS,
  wake_on_time: { x: 0.5, y: 0.28 },
  in_bed_on_time: { x: 0.5, y: 0.3 },
  phone_out_of_bedroom: { x: 0.5, y: 0.3 },
  morning_sunlight: { x: 0.62, y: 0.3 },
  steps: DEFAULT_SCENE_FOCUS,
  push_ups: { x: 0.5, y: 0.4 },
  sit_ups: { x: 0.5, y: 0.45 },
  strength_training: DEFAULT_SCENE_FOCUS,
  walk_run: { x: 0.72, y: 0.12 },
  cycling: DEFAULT_SCENE_FOCUS,
  stretching: { x: 0.5, y: 0.35 },
  balanced_meal: DEFAULT_SCENE_FOCUS,
  meditate: { x: 0.5, y: 0.18 },
  journal: DEFAULT_SCENE_FOCUS,
  breathing: { x: 0.5, y: 0.25 },
  gratitude: DEFAULT_SCENE_FOCUS,
  reading: DEFAULT_SCENE_FOCUS,
  focus_block: DEFAULT_SCENE_FOCUS,
  plan_day: { x: 0.5, y: 0.28 },
  reach_out: DEFAULT_SCENE_FOCUS,
  no_porn: DEFAULT_SCENE_FOCUS,
  no_alcohol: DEFAULT_SCENE_FOCUS,
  no_smoking: DEFAULT_SCENE_FOCUS,
  gaming_limit: DEFAULT_SCENE_FOCUS,
  environment: DEFAULT_SCENE_FOCUS,
  prepare_tomorrow: { x: 0.5, y: 0.3 },
  study: DEFAULT_SCENE_FOCUS,
  post_meal_walk: DEFAULT_SCENE_FOCUS,
  values_review: DEFAULT_SCENE_FOCUS,
  kindness: DEFAULT_SCENE_FOCUS,
  treadmill: DEFAULT_SCENE_FOCUS,
};

export const ONBOARDING_SCENES: Record<OnboardingScene, SceneSource> = {
  welcome: welcomeBackdrop,
  questionnaire: questionnaireBackdrop,
  health: healthBackdrop,
  result: resultBackdrop,
  plan: planBackdrop,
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

export function questSceneFocus(id: QuestId): SceneFocus {
  return QUEST_SCENE_FOCUS[id];
}

export const EXTRA_ART: Record<ExtraArt, SceneSource> = {
  celebration: celebrationArt,
  character_sheet: characterSheetArt,
  tier_1: tier1Art,
  tier_2: tier2Art,
  tier_3: tier3Art,
  tier_4: tier4Art,
  hard_day: hardDayArt,
  rescue: rescueArt,
  all_done: allDoneArt,
  review_intro: reviewIntroArt,
  energy_low: energyLowArt,
  energy_normal: energyNormalArt,
  energy_high: energyHighArt,
  avatar: avatarArt,
  rebuilder: rebuilderArt,
  starter: starterArt,
  fighter: fighterArt,
  striver: striverArt,
  disciplined: disciplinedArt,
  optimizer: optimizerArt,
  seeker: seekerArt,
  challenger: challengerArt,
  streak_7: streak7Art,
  streak_14: streak14Art,
  streak_30: streak30Art,
  streak_50: streak50Art,
  phase_foundation: phaseFoundationArt,
  phase_building: phaseBuildingArt,
  // The art came out with a dark band over the eyes; until it is redrawn, consolidation shows phase_building.
  phase_consolidation: null,
  cycle_end: cycleEndArt,
};

export const CELEBRATION_SCENE_FOCUS: SceneFocus = { x: 0.5, y: 0.3 };

/** The smiling face at the bottom right of the character sheet. */
export const CHARACTER_FACE_CROP: ImageCrop = { x: 0.737, y: 0.7, size: 0.256 };

/** The calm face at the top right of the character sheet, as the profile shows it. */
export const AVATAR_FACE_CROP: ImageCrop = { x: 0.762, y: 0.024, size: 0.195 };

export const WHOLE_IMAGE: ImageCrop = { x: 0, y: 0, size: 1 };

export interface CharacterPortrait {
  source: SceneSource;
  crop: ImageCrop;
}

export function celebrationScene(): SceneSource {
  return pickScene(EXTRA_ART, "celebration");
}

/** The tier has a portrait of its own, a new look for the character. */
export function hasTierPortrait(
  tier: LevelTier,
  art: Partial<Record<ExtraArt, SceneSource>> = EXTRA_ART,
): boolean {
  return pickScene(art, `tier_${tier}`) !== null;
}

function tierPortraitOr(
  tier: LevelTier,
  art: Partial<Record<ExtraArt, SceneSource>>,
  faceCrop: ImageCrop,
): CharacterPortrait {
  const portrait = pickScene(art, `tier_${tier}`);
  if (portrait !== null) return { source: portrait, crop: WHOLE_IMAGE };
  return { source: pickScene(art, "character_sheet"), crop: faceCrop };
}

/** The tier's portrait when it exists; otherwise the face cropped from the character sheet. */
export function characterPortrait(
  tier: LevelTier,
  art: Partial<Record<ExtraArt, SceneSource>> = EXTRA_ART,
): CharacterPortrait {
  return tierPortraitOr(tier, art, CHARACTER_FACE_CROP);
}

/** The profile picture: the tier's portrait; without it, the avatar art; without both, the calm face of the sheet. */
export function characterAvatar(
  tier: LevelTier,
  art: Partial<Record<ExtraArt, SceneSource>> = EXTRA_ART,
): CharacterPortrait {
  const avatar = pickScene(art, "avatar");
  if (!hasTierPortrait(tier, art) && avatar !== null) return { source: avatar, crop: WHOLE_IMAGE };
  return tierPortraitOr(tier, art, AVATAR_FACE_CROP);
}

export type ExtraArtSources = Partial<Record<ExtraArt, SceneSource>>;

export type ExtraScene = "hard_day" | "rescue" | "all_done" | "review_intro";

/** Where each landscape extra keeps the character in view when a thumbnail or a full screen crops it. */
export const EXTRA_SCENE_FOCUS: Record<ExtraScene, SceneFocus> = {
  hard_day: { x: 0.6, y: 0.3 },
  rescue: DEFAULT_SCENE_FOCUS,
  all_done: DEFAULT_SCENE_FOCUS,
  review_intro: DEFAULT_SCENE_FOCUS,
};

/** Head and shoulders of the energy portraits, so the face stays readable in a small circle. */
export const ENERGY_PORTRAIT_CROP: ImageCrop = { x: 0.15, y: 0, size: 0.7 };

export interface SceneArt {
  source: SceneSource;
  focus: SceneFocus;
}

export function extraScene(name: ExtraScene, art: ExtraArtSources = EXTRA_ART): SceneArt {
  return { source: pickScene(art, name), focus: EXTRA_SCENE_FOCUS[name] };
}

/** The extra scene when it is drawn; otherwise the fallback scene. */
export function extraSceneOr(
  name: ExtraScene,
  fallback: SceneArt,
  art: ExtraArtSources = EXTRA_ART,
): SceneArt {
  const scene = extraScene(name, art);
  return scene.source !== null ? scene : fallback;
}

/** The rescue art; without it, the scene of the quest in rescue. */
export function rescueNoticeScene(questId: QuestId, art: ExtraArtSources = EXTRA_ART): SceneArt {
  return extraSceneOr("rescue", { source: questScene(questId), focus: questSceneFocus(questId) }, art);
}

export function energyPortrait(level: Energy, art: ExtraArtSources = EXTRA_ART): SceneSource {
  return pickScene(art, `energy_${level}`);
}

export type PhaseArt = "phase_foundation" | "phase_building" | "phase_consolidation" | "cycle_end";

/** Where each phase scene keeps the character in view on a full screen or in a thumbnail. */
export const PHASE_SCENE_FOCUS: Record<PhaseArt, SceneFocus> = {
  phase_foundation: DEFAULT_SCENE_FOCUS,
  phase_building: { x: 0.55, y: 0.3 },
  phase_consolidation: DEFAULT_SCENE_FOCUS,
  cycle_end: DEFAULT_SCENE_FOCUS,
};

export function phaseArt(name: PhaseArt, art: ExtraArtSources = EXTRA_ART): SceneArt {
  return { source: pickScene(art, name), focus: PHASE_SCENE_FOCUS[name] };
}

export function streakMedal(days: StreakContract, art: ExtraArtSources = EXTRA_ART): SceneSource {
  return pickScene(art, `streak_${days}`);
}
