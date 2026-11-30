import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { withOpacity } from "../color";
import {
  BACKDROP_BUTTON_BORDER_OPACITY,
  BACKDROP_BUTTON_FILL_OPACITY,
  colors,
  MIN_TOUCH_SIZE,
  PILL_HEIGHT,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";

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
  /** Dark see-through fill, for a pill drawn over a scene. */
  backdrop?: boolean;
}

const HIT_SLOP = (MIN_TOUCH_SIZE - PILL_HEIGHT) / 2;

/** Small rounded badge with an icon and a short label. */
export function Pill({
  label,
  accessibilityLabel,
  icon,
  trailing,
  tone = "default",
  onPress,
  accessibilityHint,
  backdrop = false,
}: PillProps) {
  const style = [styles.pill, backdrop && styles.backdrop, tone === "accent" && styles.accent];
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
      <View accessible accessibilityLabel={accessibilityLabel} style={style}>
        {content}
      </View>
    );
  }

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      hitSlop={HIT_SLOP}
      style={style}
      pressedStyle={styles.pressed}
    >
      {content}
    </PressableScale>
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
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  backdrop: {
    backgroundColor: withOpacity(colors.background, BACKDROP_BUTTON_FILL_OPACITY),
    borderColor: withOpacity(colors.text, BACKDROP_BUTTON_BORDER_OPACITY),
  },
  accent: { borderColor: colors.accent },
  pressed: { backgroundColor: colors.raised },
});
