import { COMPANION_ART, type CompanionArtSources, companionScene } from "../illustrations/companionArt";
import {
  CELEBRATION_SCENE_FOCUS,
  EXTRA_ART,
  type ExtraArtSources,
  pickScene,
  type SceneArt,
} from "../illustrations/scenes";

/** The fist bump with the fox; without it, the celebration scene. */
export function dayCompleteScene(
  art: ExtraArtSources = EXTRA_ART,
  companion: CompanionArtSources = COMPANION_ART,
): SceneArt {
  const fistbump = companionScene("companion_fistbump", companion);
  if (fistbump.source !== null) return fistbump;
  return { source: pickScene(art, "celebration"), focus: CELEBRATION_SCENE_FOCUS };
}
