import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import { NATIVE_DRIVER, useReducedMotion } from "../motion";
import { POP_EASING, POP_FROM_SCALE } from "../tokens";

export interface PopInProps {
  durationMs: number;
  delayMs?: number;
  /** Starting scale. Default `POP_FROM_SCALE`. */
  fromScale?: number;
  /** Starting rotation, in degrees. */
  fromDegrees?: number;
  children: ReactNode;
}

const [x1, y1, x2, y2] = POP_EASING;
const POP = Easing.bezier(x1, y1, x2, y2);

/** Grows and fades its child in once, overshooting a little; still with reduce motion. */
export function PopIn({
  durationMs,
  delayMs = 0,
  fromScale = POP_FROM_SCALE,
  fromDegrees = 0,
  children,
}: PopInProps) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  useLayoutEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    let pop: Animated.CompositeAnimation | null = null;
    // A freshly mounted modal can take longer than the whole entry to paint its first frame; starting two frames
    // later keeps the entry from jumping straight to the end.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        pop = Animated.timing(progress, {
          toValue: 1,
          duration: durationMs,
          delay: delayMs,
          easing: POP,
          useNativeDriver: NATIVE_DRIVER,
        });
        pop.start();
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      pop?.stop();
    };
  }, [reducedMotion, durationMs, delayMs, progress]);

  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [fromScale, 1] });
  const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: [`${fromDegrees}deg`, "0deg"] });
  // The overshoot of the easing would push the opacity past 1 and back.
  const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" });

  return <Animated.View style={{ opacity, transform: [{ scale }, { rotate }] }}>{children}</Animated.View>;
}
