import { useEffect, useRef } from "react";
import { Animated, Easing, type ImageSourcePropType } from "react-native";
import Svg, { Defs, G, LinearGradient, Mask, Rect, Image as SvgImage } from "react-native-svg";
import { NATIVE_DRIVER, useReducedMotion } from "../motion";
import {
  FIGURE_BOTTOM_FADE,
  FIGURE_FLOAT_DURATION_MS,
  FIGURE_FLOAT_OFFSET,
  FIGURE_SIDE_FADE,
  MASK_OPAQUE,
} from "../tokens";
import { useGradientId, veilStops } from "./Scene";

export interface FigureCrop {
  /** Fractions of the square sheet; x can be negative when the box starts left of the sheet. */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CharacterFigureProps {
  /** A square sheet with the character drawn on it. */
  source: ImageSourcePropType;
  crop: FigureCrop;
  /** In pt; the width follows the crop's ratio. */
  height: number;
  floating?: boolean;
  accessibilityLabel: string;
}

function useFloat(enabled: boolean): Animated.Value {
  const offset = useRef(new Animated.Value(0)).current;
  const reducedMotion = useReducedMotion();
  const active = enabled && !reducedMotion;

  useEffect(() => {
    if (!active) {
      offset.setValue(0);
      return;
    }
    const half = FIGURE_FLOAT_DURATION_MS / 2;
    const easing = Easing.inOut(Easing.ease);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(offset, {
          toValue: -FIGURE_FLOAT_OFFSET,
          duration: half,
          easing,
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(offset, { toValue: 0, duration: half, easing, useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, offset]);

  return offset;
}

/**
 * A rectangle cut from a character sheet, with the side edges and the feet fading out so the dark sheet behind the
 * character never shows as a hard band over the scene.
 */
export function CharacterFigure({
  source,
  crop,
  height,
  floating = false,
  accessibilityLabel,
}: CharacterFigureProps) {
  const float = useFloat(floating);
  const sideId = useGradientId("figureSide");
  const bottomId = useGradientId("figureBottom");
  const sideMaskId = useGradientId("figureSideMask");
  const bottomMaskId = useGradientId("figureBottomMask");
  const sheet = height / crop.height;
  const width = crop.width * sheet;

  return (
    <Animated.View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={{ width, height, transform: [{ translateY: float }] }}
    >
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={sideId} x1="0" y1="0" x2="1" y2="0">
            {veilStops(FIGURE_SIDE_FADE, MASK_OPAQUE)}
          </LinearGradient>
          <LinearGradient id={bottomId} x1="0" y1="1" x2="0" y2="0">
            {veilStops(FIGURE_BOTTOM_FADE, MASK_OPAQUE)}
          </LinearGradient>
          <Mask id={sideMaskId}>
            <Rect x={0} y={0} width={width} height={height} fill={`url(#${sideId})`} />
          </Mask>
          <Mask id={bottomMaskId}>
            <Rect x={0} y={0} width={width} height={height} fill={`url(#${bottomId})`} />
          </Mask>
        </Defs>
        <G mask={`url(#${sideMaskId})`}>
          <G mask={`url(#${bottomMaskId})`}>
            <SvgImage
              href={source}
              x={-crop.x * sheet}
              y={-crop.y * sheet}
              width={sheet}
              height={sheet}
              preserveAspectRatio="none"
            />
          </G>
        </G>
      </Svg>
    </Animated.View>
  );
}
