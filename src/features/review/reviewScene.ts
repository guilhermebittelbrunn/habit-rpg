import type { QuestId } from "@/engine/types";
import { COMPANION_ART, type CompanionArtSources, companionScene } from "../illustrations/companionArt";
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

/** The fox asleep on the notebook; without it, the review's own opening art; without both, the day-planning scene. */
export function reviewIntroScene(
  art: ExtraArtSources = EXTRA_ART,
  companion: CompanionArtSources = COMPANION_ART,
): SceneArt {
  const notebook = companionScene("companion_notebook", companion);
  if (notebook.source !== null) return notebook;
  return extraSceneOr(
    "review_intro",
    { source: questScene(REVIEW_SCENE_QUEST), focus: questSceneFocus(REVIEW_SCENE_QUEST) },
    art,
  );
}
