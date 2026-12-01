import type { ProgramPhase } from "@/engine/types";
import { EXTRA_ART, type ExtraArtSources, phaseArt, type SceneArt } from "../illustrations/scenes";
import { phaseChangeScene } from "../milestones/phaseScene";

/**
 * Art behind the day's opening: the phase the program is in today. Building and consolidation fall back the same
 * way as the phase change screen; after the last day, the cycle end. Without any art, a plain surface.
 */
export function dayOpeningScene(phase: ProgramPhase, art: ExtraArtSources = EXTRA_ART): SceneArt {
  if (phase === "foundation") return phaseArt("phase_foundation", art);
  if (phase === "after") return phaseArt("cycle_end", art);
  return phaseChangeScene(phase, art);
}
