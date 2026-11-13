import type { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import { colors, DISABLED_OPACITY, MIN_TOUCH_SIZE, PRESSED_OPACITY, radius, space } from "../tokens";
import { AppText } from "./AppText";

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  leading?: ReactNode;
  disabled?: boolean;
  accessibilityLabel?: string;
  /** `radio` announces `selected` as checked, for chips that pick one option out of a group. */
  accessibilityRole?: "button" | "radio";
}

export function Chip({
  label,
  selected = false,
  onPress,
  leading,
  disabled = false,
  accessibilityLabel,
  accessibilityRole = "button",
}: ChipProps) {
  const inactive = disabled || !onPress;
  const isRadio = accessibilityRole === "radio";

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel ?? label}
      // aria-* instead of accessibilityState: react-native-web ignores accessibilityState, and React
      // Native maps aria-* onto the same native state. `disabled` already reports the disabled state.
      aria-checked={isRadio ? selected : undefined}
      aria-selected={isRadio ? undefined : selected}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {leading}
      <AppText
        variant={selected ? "bodyStrong" : "body"}
        tone={selected ? "accent" : "default"}
        style={styles.label}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: MIN_TOUCH_SIZE,
    minWidth: MIN_TOUCH_SIZE,
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space[2],
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  label: { flexShrink: 1 },
  selected: { borderColor: colors.accent },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
});
