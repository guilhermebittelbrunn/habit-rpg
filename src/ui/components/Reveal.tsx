import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { enterFrom, useReducedMotion } from "../motion";

export interface RevealProps {
  /** Position in the group; sets the stagger delay. */
  index?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Rises and fades its block in when it mounts. Only for screens seen rarely (onboarding steps, celebrations,
 * the review); a screen opened many times a day shows its content at once.
 */
export function Reveal({ index = 0, style, children }: RevealProps) {
  const reducedMotion = useReducedMotion();
  return (
    <Animated.View entering={enterFrom(index, reducedMotion)} style={style}>
      {children}
    </Animated.View>
  );
}
