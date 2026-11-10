import { Pressable, StyleSheet, View } from "react-native";
import {
  colors,
  DISABLED_OPACITY,
  MIN_TOUCH_SIZE,
  PRESSED_OPACITY,
  RANK_BADGE_SIZE,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";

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
          <Pressable
            key={option.value}
            onPress={() => onToggle(option.value)}
            disabled={disabled}
            accessibilityRole={isSingle ? "radio" : "checkbox"}
            accessibilityLabel={rank !== null && rankLabel ? rankLabel(option.label, rank) : option.label}
            // aria-checked instead of accessibilityState: react-native-web ignores accessibilityState.
            aria-checked={isSelected}
            style={({ pressed }) => [
              styles.row,
              isSelected && styles.selected,
              pressed && styles.pressed,
              disabled && styles.disabled,
            ]}
          >
            <AppText
              variant={isSelected ? "bodyStrong" : "body"}
              tone={isSelected ? "accent" : "default"}
              style={styles.label}
            >
              {option.label}
            </AppText>
            {rank !== null ? (
              <View style={styles.badge} importantForAccessibility="no" accessibilityElementsHidden>
                <AppText variant="label" style={styles.badgeText}>
                  {rank}
                </AppText>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[2] },
  row: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.accent },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
  label: { flex: 1 },
  badge: {
    width: RANK_BADGE_SIZE,
    height: RANK_BADGE_SIZE,
    borderRadius: radius.pill,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: colors.background },
});
