import { StyleSheet, View } from "react-native";
import { colors, OPTION_ROW_MIN_HEIGHT, radius, space } from "../tokens";
import { AppText } from "./AppText";
import { ChoiceMark, SelectedTint } from "./OptionRow";
import { PressableScale } from "./PressableScale";

export interface ChoiceOption {
  value: string;
  label: string;
}

export interface ChoiceListProps {
  mode: "single" | "multiple";
  options: readonly ChoiceOption[];
  /** In tap order; for ordered lists the index + 1 is the rank shown. */
  selected: readonly string[];
  ordered?: boolean;
  disabled?: boolean;
  onToggle: (value: string) => void;
  /** Accessible name of a ranked option; required for the rank to be announced. */
  rankLabel?: (label: string, rank: number) => string;
}

export function ChoiceList({
  mode,
  options,
  selected,
  ordered = false,
  disabled = false,
  onToggle,
  rankLabel,
}: ChoiceListProps) {
  const isSingle = mode === "single";

  return (
    <View style={styles.list} accessibilityRole={isSingle ? "radiogroup" : undefined}>
      {options.map((option) => {
        const index = selected.indexOf(option.value);
        const isSelected = index !== -1;
        const rank = ordered && isSelected ? index + 1 : null;
        return (
          <PressableScale
            key={option.value}
            onPress={() => onToggle(option.value)}
            disabled={disabled}
            haptic="selection"
            scaleTo={0.98}
            accessibilityRole={isSingle ? "radio" : "checkbox"}
            accessibilityLabel={rank !== null && rankLabel ? rankLabel(option.label, rank) : option.label}
            // aria-checked instead of accessibilityState: react-native-web ignores accessibilityState.
            aria-checked={isSelected}
            style={[styles.row, isSelected && styles.selected]}
            pressedStyle={styles.pressed}
          >
            {isSelected ? <SelectedTint /> : null}
            {/* Same weight in both states: a bolder label would rewrap and make the row jump. */}
            <AppText style={styles.label}>{option.label}</AppText>
            <ChoiceMark kind={isSingle ? "radio" : "checkbox"} selected={isSelected} rank={rank} />
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[2] },
  row: {
    minHeight: OPTION_ROW_MIN_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  selected: { borderColor: colors.accent },
  pressed: { backgroundColor: colors.raised },
  label: { flex: 1, minWidth: 0 },
});
