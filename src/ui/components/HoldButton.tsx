import { useEffect, useRef } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { withOpacity } from "../color";
import { haptics } from "../haptics";
import { easeOut, useReducedMotion } from "../motion";
import {
  colors,
  HOLD_BUTTON_FILL_OPACITY,
  HOLD_BUTTON_TRACK_OPACITY,
  radius,
  STATE_CHANGE_MS,
  space,
} from "../tokens";
import { AppText } from "./AppText";
import { BUTTON_HEIGHT } from "./Button";
import { PressableScale } from "./PressableScale";

const PERCENT = 100;

export interface HoldButtonProps {
  label: string;
  /** Read by screen readers; says how long to hold. */
  accessibilityHint: string;
  holdMs: number;
  disabled?: boolean;
  loading?: boolean;
  onComplete(): void;
}

/**
 * Confirms only after being held for `holdMs`; letting go earlier cancels and the bar runs back. A screen reader's
 * activate action confirms at once, since holding with VoiceOver is hard.
 */
export function HoldButton({
  label,
  accessibilityHint,
  holdMs,
  disabled = false,
  loading = false,
  onComplete,
}: HoldButtonProps) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fired = useRef(false);
  const inactive = disabled || loading;

  function stopTimer() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  // A failed save hands the button back: the bar empties for the next try.
  useEffect(() => {
    if (loading || !fired.current) return;
    fired.current = false;
    progress.set(withTiming(0, { duration: STATE_CHANGE_MS, easing: easeOut }));
  }, [loading, progress]);

  function complete() {
    if (fired.current) return;
    fired.current = true;
    haptics.medium();
    onComplete();
  }

  function start() {
    if (inactive) return;
    fired.current = false;
    stopTimer();
    cancelAnimation(progress);
    progress.set(0);
    // The timer, not the animation, decides: with reduced motion there is no animation to wait for.
    timer.current = setTimeout(() => {
      timer.current = null;
      cancelAnimation(progress);
      progress.set(1);
      complete();
    }, holdMs);
    // Slow and even while the person decides; the release below is fast because the system is answering.
    if (!reducedMotion) progress.set(withTiming(1, { duration: holdMs, easing: Easing.linear }));
  }

  function cancel() {
    if (fired.current) return;
    stopTimer();
    cancelAnimation(progress);
    if (reducedMotion) progress.set(0);
    else progress.set(withTiming(0, { duration: STATE_CHANGE_MS, easing: easeOut }));
  }

  // The fill is absolute and childless, so animating its width re-lays out nothing else.
  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * PERCENT}%` }));

  return (
    <PressableScale
      onPressIn={start}
      onPressOut={cancel}
      disabled={disabled}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      aria-disabled={inactive}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === "activate" && !inactive) complete();
      }}
      style={styles.base}
    >
      <Animated.View style={[styles.fill, fillStyle]} />
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <AppText variant="bodyStrong" numberOfLines={2} style={styles.label}>
          {label}
        </AppText>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: BUTTON_HEIGHT,
    paddingHorizontal: space[5],
    paddingVertical: space[2],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: withOpacity(colors.accent, HOLD_BUTTON_TRACK_OPACITY),
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    pointerEvents: "none",
    backgroundColor: withOpacity(colors.accent, HOLD_BUTTON_FILL_OPACITY),
  },
  label: { color: colors.text, textAlign: "center" },
});
