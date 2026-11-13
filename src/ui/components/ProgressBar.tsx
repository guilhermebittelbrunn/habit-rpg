import { StyleSheet, View } from "react-native";
import { colors, PROGRESS_BAR_HEIGHT, radius } from "../tokens";
import { hiddenFromAccessibility } from "./Scene";

const PERCENT = 100;

export interface ProgressBarProps {
  value: number;
  /** Without it the bar is hidden from the screen reader, for a bar whose value is already read next to it. */
  accessibilityLabel?: string;
  /** Gold fill, for levels. */
  tone?: "accent" | "gold";
}

export function ProgressBar({ value, accessibilityLabel, tone = "accent" }: ProgressBarProps) {
  const clamped = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  const percent = Math.round(clamped * PERCENT);

  const accessibility =
    accessibilityLabel === undefined
      ? hiddenFromAccessibility
      : ({
          accessibilityRole: "progressbar",
          accessibilityLabel,
          accessibilityValue: { min: 0, max: PERCENT, now: percent },
        } as const);

  return (
    <View {...accessibility} style={styles.track}>
      <View style={[styles.fill, tone === "gold" && styles.gold, { width: `${percent}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: PROGRESS_BAR_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.pill, backgroundColor: colors.accent },
  gold: { backgroundColor: colors.gold },
});
