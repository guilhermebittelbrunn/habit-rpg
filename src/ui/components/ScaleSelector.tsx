import { Pressable, StyleSheet, View } from "react-native";
import {
  colors,
  DISABLED_OPACITY,
  MIN_TOUCH_SIZE,
  PRESSED_OPACITY,
  radius,
  SCALE_COLUMNS,
  space,
} from "../tokens";
import { AppText } from "./AppText";

export interface ScaleSelectorProps {
  min: number;
  max: number;
  value: number | null;
  /** Legend under the first value. */
  minLabel: string;
  /** Legend under the last value. */
  maxLabel: string;
  optionLabel: (value: number) => string;
  disabled?: boolean;
  onSelect: (value: number) => void;
}

function chunk(values: readonly number[], size: number): number[][] {
  const rows: number[][] = [];
  for (let start = 0; start < values.length; start += size) rows.push(values.slice(start, start + size));
  return rows;
}

export function ScaleSelector({
  min,
  max,
  value,
  minLabel,
  maxLabel,
  optionLabel,
  disabled = false,
  onSelect,
}: ScaleSelectorProps) {
  const values = Array.from({ length: max - min + 1 }, (_, index) => min + index);

  return (
    <View style={styles.container}>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {chunk(values, SCALE_COLUMNS).map((row) => (
          <View key={row[0]} style={styles.row}>
            {row.map((option) => {
              const isSelected = option === value;
              return (
                <Pressable
                  key={option}
                  onPress={() => onSelect(option)}
                  disabled={disabled}
                  accessibilityRole="radio"
                  accessibilityLabel={optionLabel(option)}
                  aria-checked={isSelected}
                  style={({ pressed }) => [
                    styles.cell,
                    isSelected && styles.selected,
                    pressed && styles.pressed,
                    disabled && styles.disabled,
                  ]}
                >
                  <AppText variant="bodyStrong" style={isSelected ? styles.selectedText : undefined}>
                    {option}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <AppText variant="label" tone="muted">
          {minLabel}
        </AppText>
        <AppText variant="label" tone="muted">
          {maxLabel}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[3] },
  grid: { gap: space[2] },
  row: { flexDirection: "row", gap: space[2] },
  cell: {
    flex: 1,
    minHeight: MIN_TOUCH_SIZE,
    minWidth: MIN_TOUCH_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  selectedText: { color: colors.background },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
  legend: { flexDirection: "row", justifyContent: "space-between" },
});
