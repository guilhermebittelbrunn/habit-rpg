import { StyleSheet, View } from "react-native";
import { haptics } from "../haptics";
import { colors, MIN_TOUCH_SIZE, radius, space } from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";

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

/** Peers switched in place: a quiet well with the chosen segment lifted. Switching never animates. */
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
          <PressableScale
            key={option.value}
            onPress={() => {
              if (selected) return;
              haptics.selection();
              onChange(option.value);
            }}
            accessibilityRole="tab"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            aria-selected={selected}
            style={[styles.segment, selected && styles.selected]}
          >
            <AppText
              variant={selected ? "smallStrong" : "small"}
              tone={selected ? "default" : "muted"}
              numberOfLines={1}
            >
              {option.label}
            </AppText>
          </PressableScale>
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
    backgroundColor: colors.sunken,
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
  selected: { backgroundColor: colors.raised },
});
