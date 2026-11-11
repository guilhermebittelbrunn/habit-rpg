import { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet } from "react-native";
import { withOpacity } from "../color";
import { useReducedMotion } from "../motion";
import {
  colors,
  DISABLED_OPACITY,
  HOLD_BUTTON_FILL_OPACITY,
  HOLD_BUTTON_TRACK_OPACITY,
  MIN_TOUCH_SIZE,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";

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
 * Confirms only after being held for `holdMs`; letting go earlier cancels and empties the bar. A screen reader's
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
  const progress = useRef(new Animated.Value(0)).current;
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
    progress.setValue(0);
  }, [loading, progress]);

  function complete() {
    if (fired.current) return;
    fired.current = true;
    onComplete();
  }

  function start() {
    if (inactive) return;
    fired.current = false;
    stopTimer();
    progress.stopAnimation();
    progress.setValue(0);
    // The timer, not the animation, decides: with reduced motion there is no animation to wait for.
    timer.current = setTimeout(() => {
      timer.current = null;
      progress.setValue(1);
      complete();
    }, holdMs);
    if (!reducedMotion) {
      Animated.timing(progress, {
        toValue: 1,
        duration: holdMs,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();
    }
  }

  function cancel() {
    if (fired.current) return;
    stopTimer();
    progress.stopAnimation();
    progress.setValue(0);
  }

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <Pressable
      onPressIn={start}
      onPressOut={cancel}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      aria-disabled={inactive}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === "activate" && !inactive) complete();
      }}
      style={[styles.base, inactive && !loading && styles.disabled]}
    >
      <Animated.View pointerEvents="none" style={[styles.fill, { width }]} />
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <AppText variant="bodyStrong" style={styles.label}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: space[5],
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
    backgroundColor: withOpacity(colors.accent, HOLD_BUTTON_FILL_OPACITY),
  },
  label: { color: colors.text },
  disabled: { opacity: DISABLED_OPACITY },
});
