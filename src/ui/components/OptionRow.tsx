import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { withOpacity } from "../color";
import {
  colors,
  DISABLED_OPACITY,
  OPTION_ROW_MIN_HEIGHT,
  OPTION_SELECTED_FILL_OPACITY,
  PRESSED_OPACITY,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";

export interface OptionRowProps {
  label: string;
  /** danger: the label in red, for a choice that takes something out of the plan. */
  tone?: "default" | "danger";
  description?: string;
  leading?: ReactNode;
  selected: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  onPress(): void;
}

/** One choice of a single-choice list, announced as a radio button. */
export function OptionRow({
  label,
  tone = "default",
  description,
  leading,
  selected,
  disabled = false,
  accessibilityLabel,
  onPress,
}: OptionRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={description}
      // aria-* instead of accessibilityState: react-native-web ignores accessibilityState, and React
      // Native maps aria-* onto the same native state. `disabled` already reports the disabled state.
      aria-checked={selected}
      style={({ pressed }) => [
        styles.row,
        selected && styles.selected,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {leading}
      <View style={styles.text}>
        <AppText variant="bodyStrong" tone={tone}>
          {label}
        </AppText>
        {description ? (
          <AppText variant="small" tone="muted">
            {description}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: OPTION_ROW_MIN_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[3] + 2,
    paddingVertical: space[2],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: withOpacity(colors.accent, OPTION_SELECTED_FILL_OPACITY),
  },
  text: { flex: 1, minWidth: 0, gap: space[1] / 2 },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
});
