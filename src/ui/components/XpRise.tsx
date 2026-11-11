import { useEffect, useRef } from "react";
import { Animated, Easing, type StyleProp, StyleSheet, type ViewStyle } from "react-native";
import { NATIVE_DRIVER, useReducedMotion } from "../motion";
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
  style?: StyleProp<ViewStyle>;
}

/** "+XP" that fades in, rises and fades out once; decorative, and absent with reduce motion. */
export function XpRise({ label, style }: XpRiseProps) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const rise = Animated.timing(progress, {
      toValue: 1,
      duration: XP_RISE_DURATION_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: NATIVE_DRIVER,
    });
    rise.start();
    return () => rise.stop();
  }, [reducedMotion, progress]);

  if (reducedMotion) return null;

  const opacity = progress.interpolate({ inputRange: [0, XP_RISE_VISIBLE_AT, 1], outputRange: [0, 1, 0] });
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [XP_RISE_FROM, XP_RISE_TO] });

  return (
    <Animated.Text
      style={[styles.label, style, { opacity, transform: [{ translateY }] }]}
      {...hiddenFromAccessibility}
    >
      {label}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  label: { ...typography.heading, color: colors.gold, position: "absolute", pointerEvents: "none" },
});
