import { useEffect, useRef, useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { easeOut, useReducedMotion } from "../motion";
import { colors, PROGRESS_BAR_HEIGHT, radius, STATE_CHANGE_MS } from "../tokens";
import { hiddenFromAccessibility } from "./Scene";

const PERCENT = 100;
/** A bar moving to a new value travels a bit slower than a toggle, so the eye can follow the gain. */
const FILL_MS = STATE_CHANGE_MS * 2;

export interface ProgressBarProps {
  value: number;
  /** Without it the bar is hidden from the screen reader, for a bar whose value is already read next to it. */
  accessibilityLabel?: string;
  /** Gold fill, for levels; success for a goal met. */
  tone?: "accent" | "gold" | "success" | "text";
  /** Thicker or thinner than the default. */
  height?: number;
}

const FILL_COLOR = {
  accent: colors.accent,
  gold: colors.gold,
  success: colors.success,
  text: colors.text,
} as const;

export function ProgressBar({
  value,
  accessibilityLabel,
  tone = "accent",
  height = PROGRESS_BAR_HEIGHT,
}: ProgressBarProps) {
  const clamped = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  const percent = Math.round(clamped * PERCENT);
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const width = useSharedValue(0);
  const measuredWidth = useRef(0);

  useEffect(() => {
    const target = trackWidth * clamped;
    // The first measure (and a resize) lands on the value at once: a bar only travels when its value changes.
    const firstOrResize = measuredWidth.current !== trackWidth;
    measuredWidth.current = trackWidth;
    if (reducedMotion || trackWidth === 0 || firstOrResize) width.set(target);
    else width.set(withTiming(target, { duration: FILL_MS, easing: easeOut }));
  }, [clamped, trackWidth, reducedMotion, width]);

  const fillStyle = useAnimatedStyle(() => ({ width: width.get() }));

  const accessibility =
    accessibilityLabel === undefined
      ? hiddenFromAccessibility
      : ({
          accessibilityRole: "progressbar",
          accessibilityLabel,
          accessibilityValue: { min: 0, max: PERCENT, now: percent },
        } as const);

  const onLayout = (event: LayoutChangeEvent) => setTrackWidth(event.nativeEvent.layout.width);

  return (
    <View {...accessibility} onLayout={onLayout} style={[styles.track, { height }]}>
      {/* Out of flow and childless, so animating its width re-lays out nothing else. */}
      <Animated.View style={[styles.fill, { backgroundColor: FILL_COLOR[tone] }, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: radius.pill,
    backgroundColor: colors.sunken,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: "hidden",
  },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: radius.pill },
});
