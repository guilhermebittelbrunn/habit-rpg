import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { withOpacity } from "../color";
import { CheckIcon } from "../icons/QuestIcons";
import { easeOut, useReducedMotion } from "../motion";
import {
  CHOICE_MARK_BORDER,
  CHOICE_MARK_FROM_SCALE,
  CHOICE_MARK_ICON_SIZE,
  CHOICE_MARK_SIZE,
  colors,
  OPTION_ROW_MIN_HEIGHT,
  OPTION_SELECTED_FILL_OPACITY,
  radius,
  STATE_CHANGE_MS,
  space,
} from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";
import { hiddenFromAccessibility } from "./Scene";

export interface ChoiceMarkProps {
  /** Round for a single choice, square for one of many. */
  kind: "radio" | "checkbox";
  selected: boolean;
  /** Position in an ordered pick; drawn in place of the check. */
  rank?: number | null;
}

/**
 * The ring or box at the end of an option. Picking fills it with the accent and a check (or the rank), so the
 * choice reads without relying on the row's color.
 */
export function ChoiceMark({ kind, selected, rank = null }: ChoiceMarkProps) {
  const reducedMotion = useReducedMotion();
  const filled = useSharedValue(selected ? 1 : 0);
  // The rank disappears with the selection; keeping the last one stops the fill turning into a check as it fades.
  const [shownRank, setShownRank] = useState(rank);
  if (rank !== null && rank !== shownRank) setShownRank(rank);

  useEffect(() => {
    filled.set(withTiming(selected ? 1 : 0, { duration: STATE_CHANGE_MS, easing: easeOut }));
  }, [selected, filled]);

  const fillStyle = useAnimatedStyle(() => {
    const p = filled.get();
    if (reducedMotion) return { opacity: p };
    return { opacity: p, transform: [{ scale: CHOICE_MARK_FROM_SCALE + p * (1 - CHOICE_MARK_FROM_SCALE) }] };
  });

  const shape = kind === "radio" || shownRank !== null ? styles.round : styles.square;

  return (
    <View style={[styles.mark, shape]} {...hiddenFromAccessibility}>
      <Animated.View style={[styles.fill, shape, fillStyle]}>
        {shownRank !== null ? (
          <AppText variant="smallStrong" style={styles.rank}>
            {shownRank}
          </AppText>
        ) : (
          <CheckIcon color={colors.background} size={CHOICE_MARK_ICON_SIZE} />
        )}
      </Animated.View>
    </View>
  );
}

/** Accent wash over a picked row, laid on its opaque fill so a scene behind never shows through. */
export function SelectedTint() {
  return <View style={styles.tint} {...hiddenFromAccessibility} />;
}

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
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      haptic="selection"
      scaleTo={0.98}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={description}
      // aria-* instead of accessibilityState: react-native-web ignores accessibilityState, and React
      // Native maps aria-* onto the same native state. `disabled` already reports the disabled state.
      aria-checked={selected}
      style={[styles.row, selected && styles.selected]}
      pressedStyle={styles.pressed}
    >
      {selected ? <SelectedTint /> : null}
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
      <ChoiceMark kind="radio" selected={selected} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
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
  tint: {
    ...StyleSheet.absoluteFill,
    pointerEvents: "none",
    backgroundColor: withOpacity(colors.accent, OPTION_SELECTED_FILL_OPACITY),
  },
  text: { flex: 1, minWidth: 0, gap: space[1] / 2 },
  mark: {
    width: CHOICE_MARK_SIZE,
    height: CHOICE_MARK_SIZE,
    borderWidth: CHOICE_MARK_BORDER,
    borderColor: colors.textMuted,
  },
  round: { borderRadius: radius.pill },
  square: { borderRadius: radius.xs },
  fill: {
    position: "absolute",
    top: -CHOICE_MARK_BORDER,
    left: -CHOICE_MARK_BORDER,
    width: CHOICE_MARK_SIZE,
    height: CHOICE_MARK_SIZE,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
  },
  rank: { color: colors.background, fontVariant: ["tabular-nums"] },
});
