import { type ReactNode, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect } from "react-native-svg";
import type { ProgramPhase } from "@/engine/types";
import { hiddenFromAccessibility, SceneImage, useGradientId, veilStops } from "@/ui/components/Scene";
import {
  colors,
  DAY_OPENING_BASE_VEIL,
  DAY_OPENING_MAX_SCREEN_SHARE,
  DAY_OPENING_MIN_HEIGHT,
  DAY_OPENING_SIDE_VEIL,
  QUEST_HERO_TOP_VEIL,
  SCREEN_GUTTER,
  space,
} from "@/ui/tokens";
import { dayOpeningScene } from "./dayOpeningScene";

export interface DayOpeningProps {
  /** Today's phase picks the art. */
  phase: ProgramPhase;
  children: ReactNode;
}

function OpeningArt({ phase }: { phase: ProgramPhase }) {
  const [failed, setFailed] = useState(false);
  const scene = dayOpeningScene(phase);
  const baseId = useGradientId("openingBase");
  const sideId = useGradientId("openingSide");
  const topId = useGradientId("openingTop");

  return (
    <View style={[StyleSheet.absoluteFill, styles.art, styles.noTouch]} {...hiddenFromAccessibility}>
      {scene.source !== null && !failed ? (
        <SceneImage source={scene.source} focus={scene.focus} onFailed={() => setFailed(true)} />
      ) : null}
      <Svg style={[StyleSheet.absoluteFill, styles.noTouch]} width="100%" height="100%">
        <Defs>
          <LinearGradient id={baseId} x1="0" y1="1" x2="0" y2="0">
            {veilStops(DAY_OPENING_BASE_VEIL, colors.background)}
          </LinearGradient>
          <LinearGradient id={sideId} x1="0" y1="0" x2="1" y2="0">
            {veilStops(DAY_OPENING_SIDE_VEIL, colors.background)}
          </LinearGradient>
          <LinearGradient id={topId} x1="0" y1="0" x2="0" y2="1">
            {veilStops(QUEST_HERO_TOP_VEIL, colors.background)}
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${sideId})`} />
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${baseId})`} />
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${topId})`} />
      </Svg>
    </View>
  );
}

/**
 * Top of the Today screen, read as the opening of the day's chapter: the phase art fills the width behind the day
 * number and fades into the background under the text. Without the art, a plain surface takes its place.
 */
export function DayOpening({ phase, children }: DayOpeningProps) {
  const { height } = useWindowDimensions();
  const minHeight = Math.min(DAY_OPENING_MIN_HEIGHT, height * DAY_OPENING_MAX_SCREEN_SHARE);
  return (
    <View style={[styles.opening, { minHeight }]}>
      <OpeningArt phase={phase} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  opening: {
    marginHorizontal: -SCREEN_GUTTER,
    marginTop: -space[4],
    paddingHorizontal: SCREEN_GUTTER,
    paddingTop: space[6],
    justifyContent: "flex-end",
    gap: space[3],
  },
  art: { overflow: "hidden", isolation: "isolate", backgroundColor: colors.surface },
  noTouch: { pointerEvents: "none" },
});
