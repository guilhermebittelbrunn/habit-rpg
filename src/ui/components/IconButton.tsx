import type { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import { DISABLED_OPACITY, MIN_TOUCH_SIZE, PRESSED_OPACITY, radius } from "../tokens";

export interface IconButtonProps {
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
  children: ReactNode;
}

export function IconButton({ onPress, accessibilityLabel, disabled = false, children }: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}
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
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
});
