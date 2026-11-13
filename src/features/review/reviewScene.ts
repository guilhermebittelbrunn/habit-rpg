import type { QuestId } from "@/engine/types";
import {
  EXTRA_ART,
  type ExtraArtSources,
  extraSceneOr,
  questScene,
  questSceneFocus,
  type SceneArt,
} from "../illustrations/scenes";

/**
 * The weekly review is about planning the next week, so the result band borrows the scene of the day-planning
 * quest, and so does the opening when its own art is missing.
 */
export const REVIEW_SCENE_QUEST: QuestId = "plan_day";

/** The review's own opening art; without it, the day-planning scene. */
export function reviewIntroScene(art: ExtraArtSources = EXTRA_ART): SceneArt {
  return extraSceneOr(
    "review_intro",
    { source: questScene(REVIEW_SCENE_QUEST), focus: questSceneFocus(REVIEW_SCENE_QUEST) },
    art,
  );
}
