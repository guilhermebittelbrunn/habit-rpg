import { useEffect } from "react";
import { type StyleProp, StyleSheet, type TextStyle } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { easeOut, useReducedMotion } from "../motion";
import {
  colors,
  typography,
  XP_RISE_DURATION_MS,
  XP_RISE_FROM,
  XP_RISE_TO,
  XP_RISE_VISIBLE_AT,
} from "../tokens";
import { hiddenFromAccessibility } from "./Scene";

export interface XpRiseProps {
  label: string;
  /** Absolute position, given by the card. */
  style?: StyleProp<TextStyle>;
}

/** "+XP" that fades in, rises and fades out once; decorative, and absent with reduce motion. */
export function XpRise({ label, style }: XpRiseProps) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    progress.set(0);
    progress.set(withTiming(1, { duration: XP_RISE_DURATION_MS, easing: easeOut }));
  }, [reducedMotion, progress]);

  const riseStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: interpolate(p, [0, XP_RISE_VISIBLE_AT, 1], [0, 1, 0]),
      transform: [{ translateY: interpolate(p, [0, 1], [XP_RISE_FROM, XP_RISE_TO]) }],
    };
  });

  if (reducedMotion) return null;

  return (
    <Animated.Text style={[styles.label, style, riseStyle]} {...hiddenFromAccessibility}>
      {label}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.numericLarge,
    color: colors.gold,
    position: "absolute",
    pointerEvents: "none",
  },
});
