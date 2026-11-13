import type { PhaseScreen } from "@/engine/types";
import type { SceneFocus } from "@/ui/sceneFrame";
import { CELEBRATION_SCENE_FOCUS, celebrationScene, type SceneSource } from "../illustrations/scenes";

export interface PhaseSceneArt {
  source: SceneSource;
  focus: SceneFocus;
}

export function phaseChangeScene(_phase: Exclude<PhaseScreen, "after">): PhaseSceneArt {
  return { source: celebrationScene(), focus: CELEBRATION_SCENE_FOCUS };
}

export function cycleEndScene(): PhaseSceneArt {
  return { source: celebrationScene(), focus: CELEBRATION_SCENE_FOCUS };
}
