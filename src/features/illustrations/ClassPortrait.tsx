import type { ResetType } from "@/engine/types";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { CLASS_PORTRAIT_CROP, classPortrait } from "./classArt";

export interface ClassPortraitProps {
  type: ResetType;
  /** Diameter, in pt. */
  size: number;
}

/** The class portrait in a circle; nothing when the class has no art. */
export function ClassPortrait({ type, size }: ClassPortraitProps) {
  const source = classPortrait(type);
  if (source === null) return null;
  return <CroppedImage source={source} crop={CLASS_PORTRAIT_CROP} size={size} round />;
}
