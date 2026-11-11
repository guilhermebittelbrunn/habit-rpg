import { StyleSheet, View } from "react-native";
import {
  colors,
  LEVEL_BADGE_BORDER,
  LEVEL_BADGE_SIZE,
  LEVEL_RING_BORDER,
  LEVEL_RING_SIZE,
  space,
  typography,
} from "../tokens";
import { AppText } from "./AppText";
import { ProgressBar } from "./ProgressBar";
import { hiddenFromAccessibility } from "./Scene";

export interface LevelBarProps {
  leftLabel: string;
  rightLabel: string;
  /** Gold left label, for a level just reached. */
  leftTone?: "muted" | "gold";
  /** Share of the current level already earned, 0 to 1. */
  value: number;
  accessibilityLabel: string;
}

/** Two mono labels over a gold bar: the XP and the next level. */
export function LevelBar({
  leftLabel,
  rightLabel,
  leftTone = "muted",
  value,
  accessibilityLabel,
}: LevelBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.labels} {...hiddenFromAccessibility}>
        <AppText variant="label" tone="muted" style={[styles.label, leftTone === "gold" && styles.gold]}>
          {leftLabel}
        </AppText>
        <AppText variant="label" tone="muted" style={[styles.label, styles.right]}>
          {rightLabel}
        </AppText>
      </View>
      <ProgressBar value={value} tone="gold" accessibilityLabel={accessibilityLabel} />
    </View>
  );
}

export interface LevelBadgeProps {
  level: number;
  /** `ring`: gold outline with a gold number. `large`: gold disc with a dark number, over the face. */
  size: "ring" | "large";
}

/** The level number in a circle; decorative, the level is read from the text around it. */
export function LevelBadge({ level, size }: LevelBadgeProps) {
  const large = size === "large";
  return (
    <View style={[styles.badge, large ? styles.large : styles.ring]} {...hiddenFromAccessibility}>
      <AppText style={large ? styles.largeNumber : styles.ringNumber}>{level}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: space[2] },
  labels: { flexDirection: "row", justifyContent: "space-between", gap: space[2] },
  label: { textTransform: "uppercase", flexShrink: 1 },
  right: { textAlign: "right" },
  gold: { color: colors.gold },
  badge: { alignItems: "center", justifyContent: "center", flexShrink: 0 },
  ring: {
    width: LEVEL_RING_SIZE,
    height: LEVEL_RING_SIZE,
    borderRadius: LEVEL_RING_SIZE / 2,
    borderWidth: LEVEL_RING_BORDER,
    borderColor: colors.gold,
  },
  large: {
    width: LEVEL_BADGE_SIZE,
    height: LEVEL_BADGE_SIZE,
    borderRadius: LEVEL_BADGE_SIZE / 2,
    borderWidth: LEVEL_BADGE_BORDER,
    borderColor: colors.background,
    backgroundColor: colors.gold,
  },
  ringNumber: { ...typography.heading, color: colors.gold },
  largeNumber: { ...typography.title, color: colors.background },
});
