import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { withOpacity } from "../color";
import type { HapticKind } from "../haptics";
import { colors, MIN_TOUCH_SIZE, OPTION_SELECTED_FILL_OPACITY, radius, space } from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  leading?: ReactNode;
  disabled?: boolean;
  accessibilityLabel?: string;
  /** `radio` announces `selected` as checked, for chips that pick one option out of a group. */
  accessibilityRole?: "button" | "radio";
  /** A chip picks a value, so it ticks like a picker; null silences it. */
  haptic?: HapticKind | null;
}

export function Chip({
  label,
  selected = false,
  onPress,
  leading,
  disabled = false,
  accessibilityLabel,
  accessibilityRole = "button",
  haptic = "selection",
}: ChipProps) {
  const isRadio = accessibilityRole === "radio";

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      haptic={haptic ?? undefined}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel ?? label}
      // aria-* instead of accessibilityState: react-native-web ignores accessibilityState, and React
      // Native maps aria-* onto the same native state. `disabled` already reports the disabled state.
      aria-checked={isRadio ? selected : undefined}
      aria-selected={isRadio ? undefined : selected}
      style={[styles.chip, selected && styles.selected]}
      pressedStyle={selected ? undefined : styles.pressed}
    >
      {leading}
      <AppText
        variant={selected ? "bodyStrong" : "body"}
        tone={selected ? "accent" : "default"}
        style={styles.label}
      >
        {label}
      </AppText>
    </PressableScale>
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
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  label: { flexShrink: 1 },
  selected: {
    borderColor: colors.accent,
    backgroundColor: withOpacity(colors.accent, OPTION_SELECTED_FILL_OPACITY),
  },
  pressed: { backgroundColor: colors.raised },
});
