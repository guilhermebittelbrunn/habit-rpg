import { StyleSheet, View } from "react-native";
import { colors, PROGRESS_BAR_HEIGHT, radius } from "../tokens";

const PERCENT = 100;

export interface ProgressBarProps {
  value: number;
  accessibilityLabel: string;
  /** Gold fill, for levels. */
  tone?: "accent" | "gold";
}

export function ProgressBar({ value, accessibilityLabel, tone = "accent" }: ProgressBarProps) {
  const clamped = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  const percent = Math.round(clamped * PERCENT);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: PERCENT, now: percent }}
      style={styles.track}
    >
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
