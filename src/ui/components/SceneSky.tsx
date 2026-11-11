import { useState } from "react";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect } from "react-native-svg";
import type { SceneFocus } from "../sceneFrame";
import { colors, SKY_VEIL } from "../tokens";
import { hiddenFromAccessibility, SceneImage, useGradientId, veilStops } from "./Scene";

export interface SceneSkyProps {
  /** Without an image, or when it fails to load, only the veil over the dark background. */
  source: ImageSourcePropType | null;
  focus: SceneFocus;
  height: number;
}

/** Scene across the top of a screen, fading into the background toward the bottom; decorative. */
export function SceneSky({ source, focus, height }: SceneSkyProps) {
  const [failed, setFailed] = useState(false);
  const veilId = useGradientId("skyVeil");

  return (
    <View style={[styles.sky, { height }]} {...hiddenFromAccessibility}>
      {source != null && !failed ? (
        <SceneImage source={source} focus={focus} onFailed={() => setFailed(true)} />
      ) : null}
      <Svg style={[StyleSheet.absoluteFill, styles.noTouch]} width="100%" height="100%">
        <Defs>
          <LinearGradient id={veilId} x1="0" y1="1" x2="0" y2="0">
            {veilStops(SKY_VEIL, colors.background)}
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${veilId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  sky: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
    pointerEvents: "none",
    backgroundColor: colors.background,
  },
  noTouch: { pointerEvents: "none" },
});
