import type { ResetType } from "@/engine/types";
import type { ImageCrop } from "@/ui/components/CroppedImage";
import { EXTRA_ART, type ExtraArtSources, pickScene, type SceneSource } from "./scenes";

/** Head and shoulders of a class portrait, so the face fills a small circle. */
export const CLASS_PORTRAIT_CROP: ImageCrop = { x: 0.2, y: 0.02, size: 0.6 };

/** Each reset type is drawn as a class portrait named after it. */
export function classPortrait(type: ResetType, art: ExtraArtSources = EXTRA_ART): SceneSource {
  return pickScene(art, type);
}
