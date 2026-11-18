import type { CompanionStage } from "@/engine/types";
import type { SceneFocus } from "@/ui/sceneFrame";
import adultArt from "../../../assets/illustrations/companion/companion_adult.webp";
import fistbumpArt from "../../../assets/illustrations/companion/companion_fistbump.webp";
import kitArt from "../../../assets/illustrations/companion/companion_kit.webp";
import laceArt from "../../../assets/illustrations/companion/companion_lace.webp";
import notebookArt from "../../../assets/illustrations/companion/companion_notebook.webp";
import spiritArt from "../../../assets/illustrations/companion/companion_spirit.webp";
import youngArt from "../../../assets/illustrations/companion/companion_young.webp";
import { pickScene, type SceneArt, type SceneSource } from "./scenes";

export type CompanionScene = "companion_lace" | "companion_notebook" | "companion_fistbump";
export type CompanionArt = `companion_${CompanionStage}` | "companion_spirit" | CompanionScene;
export type CompanionArtSources = Partial<Record<CompanionArt, SceneSource>>;

export const MAX_COMPANION_ART_BYTES = 100_000;

// Metro only bundles images imported statically, so every art needs its own import.
export const COMPANION_ART: Record<CompanionArt, SceneSource> = {
  companion_kit: kitArt,
  companion_young: youngArt,
  companion_adult: adultArt,
  companion_spirit: spiritArt,
  companion_lace: laceArt,
  companion_notebook: notebookArt,
  companion_fistbump: fistbumpArt,
};

/** Where each landscape scene keeps the fox in view when a thumbnail or a full screen crops it. */
export const COMPANION_SCENE_FOCUS: Record<CompanionScene, SceneFocus> = {
  companion_lace: { x: 0.6, y: 0.5 },
  companion_notebook: { x: 0.65, y: 0.5 },
  companion_fistbump: { x: 0.75, y: 0.4 },
};

export function companionPortrait(
  stage: CompanionStage,
  art: CompanionArtSources = COMPANION_ART,
): SceneSource {
  return pickScene(art, `companion_${stage}`);
}

export function companionSpirit(art: CompanionArtSources = COMPANION_ART): SceneSource {
  return pickScene(art, "companion_spirit");
}

export function companionScene(name: CompanionScene, art: CompanionArtSources = COMPANION_ART): SceneArt {
  return { source: pickScene(art, name), focus: COMPANION_SCENE_FOCUS[name] };
}
