import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { colors, MIN_TOUCH_SIZE, PILL_HEIGHT, PRESSED_OPACITY, radius, space } from "../tokens";
import { AppText } from "./AppText";

export interface PillProps {
  label: string;
  accessibilityLabel: string;
  icon?: ReactNode;
  /** Drawn after the label, e.g. a chevron on a pill that opens a choice. */
  trailing?: ReactNode;
  tone?: "default" | "accent";
  /** Turns the pill into a button. */
  onPress?: () => void;
  accessibilityHint?: string;
}

const HIT_SLOP = (MIN_TOUCH_SIZE - PILL_HEIGHT) / 2;

/** Small rounded badge with an icon and a short mono label. */
export function Pill({
  label,
  accessibilityLabel,
  icon,
  trailing,
  tone = "default",
  onPress,
  accessibilityHint,
}: PillProps) {
  const content = (
    <>
      {icon}
      <AppText variant="label" tone={tone === "accent" ? "accent" : "default"} numberOfLines={1}>
        {label}
      </AppText>
      {trailing}
    </>
  );

  if (!onPress) {
    return (
      <View
        accessible
        accessibilityLabel={accessibilityLabel}
        style={[styles.pill, tone === "accent" && styles.accent]}
      >
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      hitSlop={HIT_SLOP}
      style={({ pressed }) => [styles.pill, tone === "accent" && styles.accent, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: PILL_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: space[1],
    paddingHorizontal: space[2] + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  accent: { borderColor: colors.accent },
  pressed: { opacity: PRESSED_OPACITY },
});
