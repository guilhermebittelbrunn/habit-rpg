import { LAST_STORY_CHAPTER } from "@/engine/constants";
import type { PhaseScreen } from "@/engine/types";
import {
  CHAPTER_ART,
  type ChapterArtSources,
  type CoverArt,
  chapterCoverOrNull,
} from "../illustrations/chapterArt";
import {
  CELEBRATION_SCENE_FOCUS,
  EXTRA_ART,
  type ExtraArtSources,
  type PhaseArt,
  phaseArt,
  pickScene,
  type SceneArt,
} from "../illustrations/scenes";

function phaseArtOr(name: PhaseArt, fallback: SceneArt, art: ExtraArtSources): SceneArt {
  const scene = phaseArt(name, art);
  return scene.source !== null ? scene : fallback;
}

function celebration(art: ExtraArtSources): SceneArt {
  return { source: pickScene(art, "celebration"), focus: CELEBRATION_SCENE_FOCUS };
}

/** Background of the phase change screen: the phase's art, then the building art, then the celebration scene. */
export function phaseChangeScene(
  phase: Exclude<PhaseScreen, "after">,
  art: ExtraArtSources = EXTRA_ART,
): SceneArt {
  const building = phaseArtOr("phase_building", celebration(art), art);
  return phase === "building" ? building : phaseArtOr("phase_consolidation", building, art);
}

export function cycleEndScene(art: ExtraArtSources = EXTRA_ART): SceneArt {
  return phaseArtOr("cycle_end", celebration(art), art);
}

/** The last chapter's cover; null when its art is missing, and the cycle end keeps its own scene. */
export function cycleEndChapterCover(art: ChapterArtSources = CHAPTER_ART): CoverArt | null {
  return chapterCoverOrNull(LAST_STORY_CHAPTER, art);
}
