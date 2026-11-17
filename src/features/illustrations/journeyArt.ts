import type { ActivePhase } from "@/engine/types";
import type { SceneFocus } from "@/ui/sceneFrame";
import { PORTRAIT_ART_ASPECT_RATIO, QUEST_SCENE_ASPECT_RATIO } from "@/ui/tokens";
import buildingMap from "../../../assets/illustrations/journey/map_building.webp";
import consolidationMap from "../../../assets/illustrations/journey/map_consolidation.webp";
import foundationMap from "../../../assets/illustrations/journey/map_foundation.webp";
import { pickScene, type SceneArt, type SceneSource } from "./scenes";

export type JourneyArt = `map_${ActivePhase}`;

export type JourneyArtSources = Partial<Record<JourneyArt, SceneSource>>;

export const MAX_JOURNEY_ART_BYTES = 250_000;

// Metro only bundles images imported statically, so every region needs its own import.
export const JOURNEY_ART: Record<JourneyArt, SceneSource> = {
  map_foundation: foundationMap,
  map_building: buildingMap,
  map_consolidation: consolidationMap,
};

/** Where each region keeps its glowing trail in view when a banner crops it. */
export const JOURNEY_ART_FOCUS: Record<ActivePhase, SceneFocus> = {
  foundation: { x: 0.5, y: 0.55 },
  building: { x: 0.6, y: 0.45 },
  consolidation: { x: 0.65, y: 0.45 },
};

/** The foundation map is portrait; the other two are landscape. */
export const JOURNEY_ART_ASPECT_RATIO: Record<ActivePhase, number> = {
  foundation: PORTRAIT_ART_ASPECT_RATIO,
  building: QUEST_SCENE_ASPECT_RATIO,
  consolidation: QUEST_SCENE_ASPECT_RATIO,
};

export interface RegionArt extends SceneArt {
  aspectRatio: number;
}

/** The region's map; without it, no image, but the same focus and aspect ratio. */
export function journeyRegionArt(phase: ActivePhase, art: JourneyArtSources = JOURNEY_ART): RegionArt {
  return {
    source: pickScene(art, `map_${phase}`),
    focus: JOURNEY_ART_FOCUS[phase],
    aspectRatio: JOURNEY_ART_ASPECT_RATIO[phase],
  };
}
