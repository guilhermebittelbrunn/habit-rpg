import type { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import { withOpacity } from "../color";
import {
  BACKDROP_BUTTON_BORDER_OPACITY,
  BACKDROP_BUTTON_FILL_OPACITY,
  colors,
  DISABLED_OPACITY,
  MIN_TOUCH_SIZE,
  PRESSED_OPACITY,
  radius,
} from "../tokens";

export interface IconButtonProps {
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
  /** Round dark fill and a faint border, for buttons drawn over a scene. */
  backdrop?: boolean;
  children: ReactNode;
}

export function IconButton({
  onPress,
  accessibilityLabel,
  disabled = false,
  backdrop = false,
  children,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        backdrop && styles.backdrop,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {children}
    </Pressable>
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
  backdrop: {
    backgroundColor: withOpacity(colors.background, BACKDROP_BUTTON_FILL_OPACITY),
    borderWidth: 1,
    borderColor: withOpacity(colors.text, BACKDROP_BUTTON_BORDER_OPACITY),
  },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
});
