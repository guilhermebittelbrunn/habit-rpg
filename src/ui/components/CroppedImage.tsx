import { useState } from "react";
import { Image, type ImageSourcePropType, StyleSheet, View } from "react-native";
import { colors } from "../tokens";
import { hiddenFromAccessibility } from "./Scene";

/** Square part of a square image: top-left corner and side, as fractions of the image's side (0 to 1). */
export interface ImageCrop {
  x: number;
  y: number;
  size: number;
}

export interface CroppedImageProps {
  /** Without an image, or when it fails to load, the square stays plain surface. */
  source: ImageSourcePropType | null;
  crop: ImageCrop;
  /** Side of the square on screen, in pt. */
  size: number;
  round?: boolean;
}

/** A square crop of a square image; decorative, hidden from assistive tech. */
export function CroppedImage({ source, crop, size, round = false }: CroppedImageProps) {
  const [failed, setFailed] = useState(false);
  const side = size / crop.size;

  return (
    <View
      style={[styles.frame, { width: size, height: size, borderRadius: round ? size / 2 : 0 }]}
      {...hiddenFromAccessibility}
    >
      {source != null && !failed ? (
        <Image
          source={source}
          resizeMode="stretch"
          style={[styles.image, { width: side, height: side, left: -crop.x * side, top: -crop.y * side }]}
          onError={() => setFailed(true)}
          accessible={false}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden", backgroundColor: colors.surface, pointerEvents: "none" },
  image: { position: "absolute" },
});
