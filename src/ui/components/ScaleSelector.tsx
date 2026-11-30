import { StyleSheet, View } from "react-native";
import { colors, MIN_TOUCH_SIZE, OPTION_ROW_MIN_HEIGHT, radius, SCALE_COLUMNS, space } from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";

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
                <PressableScale
                  key={option}
                  onPress={() => onSelect(option)}
                  disabled={disabled}
                  haptic="selection"
                  scaleTo={0.94}
                  accessibilityRole="radio"
                  accessibilityLabel={optionLabel(option)}
                  aria-checked={isSelected}
                  style={[styles.cell, isSelected && styles.selected]}
                  pressedStyle={isSelected ? undefined : styles.pressed}
                >
                  <AppText variant="numericLarge" style={isSelected ? styles.selectedText : undefined}>
                    {option}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <AppText variant="small" tone="muted" style={styles.legendText}>
          {minLabel}
        </AppText>
        <AppText variant="small" tone="muted" style={[styles.legendText, styles.legendEnd]}>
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
    minHeight: OPTION_ROW_MIN_HEIGHT,
    minWidth: MIN_TOUCH_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.raised,
  },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  selectedText: { color: colors.background },
  pressed: { backgroundColor: colors.borderStrong },
  legend: { flexDirection: "row", justifyContent: "space-between", gap: space[4] },
  legendText: { flexShrink: 1 },
  legendEnd: { textAlign: "right" },
});
