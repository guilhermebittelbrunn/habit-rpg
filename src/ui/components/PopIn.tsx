import { type ReactNode, useEffect } from "react";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { easeOut, useReducedMotion } from "../motion";
import { CELEBRATION_POP_DAMPING, CELEBRATION_POP_FROM_SCALE, ENTER_MS } from "../tokens";

export interface PopInProps {
  /** Perceived duration of the spring. */
  durationMs: number;
  delayMs?: number;
  /** Starting scale, close to 1: nothing appears from nothing. Default `CELEBRATION_POP_FROM_SCALE`. */
  fromScale?: number;
  /** Starting rotation, in degrees. */
  fromDegrees?: number;
  children: ReactNode;
}

/**
 * Celebration entrance: fades in while it springs from just under full size, a little past it and back. With
 * reduce motion only the fade is left.
 */
export function PopIn({
  durationMs,
  delayMs = 0,
  fromScale = CELEBRATION_POP_FROM_SCALE,
  fromDegrees = 0,
  children,
}: PopInProps) {
  const reducedMotion = useReducedMotion();
  const shown = useSharedValue(0);
  const pop = useSharedValue(0);

  useEffect(() => {
    // A freshly mounted modal can take longer than the whole entry to paint its first frame; starting two frames
    // later keeps the entry from jumping straight to the end.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        shown.set(withDelay(delayMs, withTiming(1, { duration: ENTER_MS, easing: easeOut })));
        if (reducedMotion) pop.set(1);
        else
          pop.set(
            withDelay(
              delayMs,
              withSpring(1, { duration: durationMs, dampingRatio: CELEBRATION_POP_DAMPING }),
            ),
          );
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimation(shown);
      cancelAnimation(pop);
    };
  }, [reducedMotion, durationMs, delayMs, shown, pop]);

  const style = useAnimatedStyle(() => {
    const p = pop.get();
    return {
      opacity: shown.get(),
      transform: [{ scale: fromScale + (1 - fromScale) * p }, { rotate: `${fromDegrees * (1 - p)}deg` }],
    };
  });

  return <Animated.View style={style}>{children}</Animated.View>;
}
