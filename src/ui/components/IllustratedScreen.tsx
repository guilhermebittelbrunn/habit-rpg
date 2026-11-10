import type { ImageSourcePropType } from "react-native";
import { SceneBackdrop } from "./Scene";
import { Screen, type ScreenProps } from "./Screen";

export interface IllustratedScreenProps extends Omit<ScreenProps, "backdrop"> {
  scene: ImageSourcePropType | null;
}

export function IllustratedScreen({ scene, ...screen }: IllustratedScreenProps) {
  return <Screen {...screen} backdrop={scene ? <SceneBackdrop source={scene} /> : undefined} />;
}
