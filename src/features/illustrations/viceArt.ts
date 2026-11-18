import type { Vice } from "@/engine/questionnaire";
import { type QuestId, SHADOW_STAGES, type ShadowStage } from "@/engine/types";
import type { SceneFocus } from "@/ui/sceneFrame";
import { SHADOW_FALLBACK_OPACITY, SQUARE_ART_ASPECT_RATIO } from "@/ui/tokens";
import alcoholStrongArt from "../../../assets/illustrations/vices/vice_alcohol_strong.webp";
import gamingFadingArt from "../../../assets/illustrations/vices/vice_gaming_fading.webp";
import gamingStrongArt from "../../../assets/illustrations/vices/vice_gaming_strong.webp";
import gamingWeakArt from "../../../assets/illustrations/vices/vice_gaming_weak.webp";
import junkFoodStrongArt from "../../../assets/illustrations/vices/vice_junk_food_strong.webp";
import pornFadingArt from "../../../assets/illustrations/vices/vice_porn_fading.webp";
import pornStrongArt from "../../../assets/illustrations/vices/vice_porn_strong.webp";
import pornWeakArt from "../../../assets/illustrations/vices/vice_porn_weak.webp";
import procrastinationStrongArt from "../../../assets/illustrations/vices/vice_procrastination_strong.webp";
import relapseArt from "../../../assets/illustrations/vices/vice_relapse.webp";
import smokingFadingArt from "../../../assets/illustrations/vices/vice_smoking_fading.webp";
import smokingStrongArt from "../../../assets/illustrations/vices/vice_smoking_strong.webp";
import smokingWeakArt from "../../../assets/illustrations/vices/vice_smoking_weak.webp";
import socialMediaFadingArt from "../../../assets/illustrations/vices/vice_social_media_fading.webp";
import socialMediaStrongArt from "../../../assets/illustrations/vices/vice_social_media_strong.webp";
import socialMediaWeakArt from "../../../assets/illustrations/vices/vice_social_media_weak.webp";
import { COMPANION_ART, type CompanionArtSources, companionScene } from "./companionArt";
import {
  EXTRA_ART,
  type ExtraArtSources,
  pickScene,
  rescueNoticeScene,
  type SceneArt,
  type SceneSource,
} from "./scenes";

export type ViceArt = `vice_${Vice}_${ShadowStage}` | "vice_relapse";

export const MAX_VICE_ART_BYTES = 100_000;

// Metro only bundles images imported statically, so every shadow needs its own import.
export const VICE_ART: Record<ViceArt, SceneSource> = {
  vice_social_media_strong: socialMediaStrongArt,
  vice_social_media_weak: socialMediaWeakArt,
  vice_social_media_fading: socialMediaFadingArt,
  vice_porn_strong: pornStrongArt,
  vice_porn_weak: pornWeakArt,
  vice_porn_fading: pornFadingArt,
  vice_smoking_strong: smokingStrongArt,
  vice_smoking_weak: smokingWeakArt,
  vice_smoking_fading: smokingFadingArt,
  vice_gaming_strong: gamingStrongArt,
  vice_gaming_weak: gamingWeakArt,
  vice_gaming_fading: gamingFadingArt,
  vice_junk_food_strong: junkFoodStrongArt,
  vice_junk_food_weak: null,
  vice_junk_food_fading: null,
  vice_alcohol_strong: alcoholStrongArt,
  vice_alcohol_weak: null,
  vice_alcohol_fading: null,
  vice_procrastination_strong: procrastinationStrongArt,
  vice_procrastination_weak: null,
  vice_procrastination_fading: null,
  vice_relapse: relapseArt,
};

export type ViceArtSources = Partial<Record<ViceArt, SceneSource>>;

/** The square art keeps the whole figure in view in any frame. */
export const VICE_ART_FOCUS: SceneFocus = { x: 0.5, y: 0.5 };

export interface ShadowArt {
  source: SceneSource;
  opacity: number;
}

/** The stage's art; without it, the closest earlier stage's art, dimmed; without any, no image. */
export function viceShadowArt(vice: Vice, stage: ShadowStage, art: ViceArtSources = VICE_ART): ShadowArt {
  const own = pickScene(art, `vice_${vice}_${stage}`);
  if (own !== null || stage === "strong") return { source: own, opacity: 1 };
  const earlier = SHADOW_STAGES.slice(0, SHADOW_STAGES.indexOf(stage)).reverse();
  for (const candidate of earlier) {
    const source = pickScene(art, `vice_${vice}_${candidate}`);
    if (source !== null) return { source, opacity: SHADOW_FALLBACK_OPACITY[stage] };
  }
  return { source: null, opacity: 1 };
}

export interface RescueArt extends SceneArt {
  aspectRatio?: number;
}

/**
 * A vice quest in rescue shows the relapse shadow; any other quest, or a vice quest without that art, shows the
 * fox pulling the lace; without it, the rescue scene.
 */
export function rescueArt(
  questId: QuestId,
  vice: Vice | null,
  art: ViceArtSources = VICE_ART,
  extras: ExtraArtSources = EXTRA_ART,
  companion: CompanionArtSources = COMPANION_ART,
): RescueArt {
  const relapse = pickScene(art, "vice_relapse");
  if (vice !== null && relapse !== null) {
    return { source: relapse, focus: VICE_ART_FOCUS, aspectRatio: SQUARE_ART_ASPECT_RATIO };
  }
  const lace = companionScene("companion_lace", companion);
  return lace.source !== null ? lace : rescueNoticeScene(questId, extras);
}
