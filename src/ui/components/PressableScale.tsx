import { useState } from "react";
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { type HapticKind, haptics } from "../haptics";
import { easeOut, useReducedMotion } from "../motion";
import { DISABLED_OPACITY, PRESS_IN_MS, PRESS_OUT_MS, PRESS_SCALE, PRESSED_OPACITY } from "../tokens";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** A finger drifting this far off the element keeps the press alive. */
const PRESS_RETENTION = { top: 16, left: 16, right: 16, bottom: 16 } as const;

export interface PressableScaleProps extends Omit<PressableProps, "style" | "children"> {
  style?: StyleProp<ViewStyle>;
  /** Added while the finger is down, for a fill that darkens or lifts. */
  pressedStyle?: StyleProp<ViewStyle>;
  /** Fired with the press, in the same frame as the visual change. */
  haptic?: HapticKind;
  /** How far it sinks. Big surfaces sink less than small buttons. */
  scaleTo?: number;
  children?: PressableProps["children"];
}

/**
 * Every pressable in the app: it sinks on press-in and springs back on release, so the touch is answered before
 * the action runs. With reduce motion it dims instead of moving.
 */
export function PressableScale({
  style,
  pressedStyle,
  haptic,
  scaleTo = PRESS_SCALE,
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  children,
  ...rest
}: PressableScaleProps) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const [pressed, setPressed] = useState(false);

  const restOpacity = disabled ? DISABLED_OPACITY : 1;
  const animatedStyle = useAnimatedStyle(() => {
    const p = progress.get();
    if (reducedMotion) return { opacity: restOpacity * (1 - p * (1 - PRESSED_OPACITY)) };
    return { opacity: restOpacity, transform: [{ scale: 1 - p * (1 - scaleTo) }] };
  });

  const handlePressIn = (event: GestureResponderEvent) => {
    progress.set(withTiming(1, { duration: PRESS_IN_MS, easing: easeOut }));
    if (pressedStyle) setPressed(true);
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    progress.set(withTiming(0, { duration: PRESS_OUT_MS, easing: easeOut }));
    if (pressedStyle) setPressed(false);
    onPressOut?.(event);
  };

  const handlePress = (event: GestureResponderEvent) => {
    if (haptic) haptics[haptic]();
    onPress?.(event);
  };

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      pressRetentionOffset={PRESS_RETENTION}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress ? handlePress : undefined}
      style={[style, pressed && pressedStyle, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
