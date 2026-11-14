import type { Ref } from "react";
import { type HostInstance, type LayoutChangeEvent, StyleSheet, View } from "react-native";
import { Chip } from "@/ui/components/Chip";
import { space } from "@/ui/tokens";

export interface CurrentDaysPickerProps {
  max: number;
  value: number;
  labelOf: (days: number) => string;
  accessibilityLabelOf: (days: number) => string;
  onSelect: (days: number) => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  ref?: Ref<HostInstance>;
}

/** Options from 0 to `max` days a week, one radio chip each. */
export function CurrentDaysPicker({
  max,
  value,
  labelOf,
  accessibilityLabelOf,
  onSelect,
  onLayout,
  ref,
}: CurrentDaysPickerProps) {
  const options = Array.from({ length: max + 1 }, (_, days) => days);
  return (
    <View ref={ref} style={styles.row} accessibilityRole="radiogroup" onLayout={onLayout}>
      {options.map((days) => (
        <Chip
          key={days}
          label={labelOf(days)}
          selected={days === value}
          accessibilityRole="radio"
          accessibilityLabel={accessibilityLabelOf(days)}
          onPress={() => onSelect(days)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
