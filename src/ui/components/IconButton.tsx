import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { withOpacity } from "../color";
import type { HapticKind } from "../haptics";
import {
  BACKDROP_BUTTON_BORDER_OPACITY,
  BACKDROP_BUTTON_FILL_OPACITY,
  CHECK_PRESS_SCALE,
  colors,
  MIN_TOUCH_SIZE,
  radius,
} from "../tokens";
import { PressableScale } from "./PressableScale";

export interface IconButtonProps {
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
  /** Round dark fill and a faint border, for buttons drawn over a scene. */
  backdrop?: boolean;
  /** Round raised fill, for a button that sits on the plain background. */
  filled?: boolean;
  haptic?: HapticKind;
  children: ReactNode;
}

export function IconButton({
  onPress,
  accessibilityLabel,
  disabled = false,
  backdrop = false,
  filled = false,
  haptic,
  children,
}: IconButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      haptic={haptic}
      scaleTo={CHECK_PRESS_SCALE}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={[styles.button, filled && styles.filled, backdrop && styles.backdrop]}
      pressedStyle={styles.pressed}
    >
      {children}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
  },
  filled: { backgroundColor: colors.surface },
  backdrop: {
    backgroundColor: withOpacity(colors.background, BACKDROP_BUTTON_FILL_OPACITY),
    borderWidth: 1,
    borderColor: withOpacity(colors.text, BACKDROP_BUTTON_BORDER_OPACITY),
  },
  pressed: { backgroundColor: colors.raised },
});
