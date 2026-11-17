import { Pressable, StyleSheet, View } from "react-native";
import { colors, MIN_TOUCH_SIZE, PRESSED_OPACITY, radius, space } from "../tokens";
import { AppText } from "./AppText";

export interface SegmentBarOption<T extends string> {
  value: T;
  label: string;
  accessibilityLabel?: string;
}

export interface SegmentBarProps<T extends string> {
  options: readonly SegmentBarOption<T>[];
  value: T;
  onChange(value: T): void;
  /** Name of the group for assistive tech. */
  accessibilityLabel?: string;
}

export function SegmentBar<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentBarProps<T>) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={styles.bar}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            aria-selected={selected}
            style={({ pressed }) => [styles.segment, selected && styles.selected, pressed && styles.pressed]}
          >
            <AppText
              variant={selected ? "bodyStrong" : "body"}
              tone="muted"
              style={selected && styles.selectedLabel}
              numberOfLines={1}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    gap: space[1],
    padding: space[1],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  segment: {
    flex: 1,
    minWidth: 0,
    minHeight: MIN_TOUCH_SIZE,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[1],
    borderRadius: radius.sm,
  },
  selected: { backgroundColor: colors.text },
  selectedLabel: { color: colors.background },
  pressed: { opacity: PRESSED_OPACITY },
});
