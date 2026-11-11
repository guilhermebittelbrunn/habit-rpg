import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { ChevronRightIcon } from "../icons/ChevronIcons";
import {
  colors,
  METER_BAR_HEIGHT,
  METER_BAR_WIDTH,
  METER_ROW_MIN_HEIGHT,
  METER_VALUE_WIDTH,
  MIN_TOUCH_SIZE,
  PRESSED_OPACITY,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";

const PERCENT = 100;

export interface MeterRowProps {
  label: string;
  /** Fill of the bar, 0 to 1. */
  value: number;
  /** Short text at the end, in mono: "86%", "62". */
  valueText: string;
  /** The whole row is read as one element. */
  accessibilityLabel: string;
  /** Drawn before the label, like a pillar icon. */
  icon?: ReactNode;
  /** `success`: green bar. `accent`: orange label, bar and number. `default`: cream bar. */
  tone?: "default" | "success" | "accent";
  /** Turns the row into a link with a chevron at the end. */
  onPress?(): void;
}

const fillColors = { default: colors.text, success: colors.success, accent: colors.accent } as const;

/** Label, a short bar and a number on one line; the label wraps instead of cutting. */
export function MeterRow({
  label,
  value,
  valueText,
  accessibilityLabel,
  icon,
  tone = "default",
  onPress,
}: MeterRowProps) {
  const accent = tone === "accent";
  const clamped = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  const content = (
    <>
      {icon}
      <AppText
        variant={accent ? "bodyStrong" : "body"}
        tone={accent ? "accent" : "default"}
        style={styles.label}
      >
        {label}
      </AppText>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.round(clamped * PERCENT)}%`, backgroundColor: fillColors[tone] },
          ]}
        />
      </View>
      <AppText variant="label" tone={accent ? "accent" : "default"} style={styles.value}>
        {valueText}
      </AppText>
      {onPress ? <ChevronRightIcon color={accent ? colors.accent : colors.textMuted} /> : null}
    </>
  );

  if (onPress)
    return (
      <Pressable
        role="link"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [styles.row, styles.link, pressed && styles.pressed]}
      >
        {content}
      </Pressable>
    );

  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={styles.row}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: METER_ROW_MIN_HEIGHT, flexDirection: "row", alignItems: "center", gap: space[2] },
  link: { minHeight: MIN_TOUCH_SIZE },
  pressed: { opacity: PRESSED_OPACITY },
  label: { flex: 1, minWidth: 0 },
  track: {
    width: METER_BAR_WIDTH,
    height: METER_BAR_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.pill },
  value: { width: METER_VALUE_WIDTH, textAlign: "right" },
});
