import { ActivityIndicator, StyleSheet } from "react-native";
import type { HapticKind } from "../haptics";
import { colors, MIN_TOUCH_SIZE, radius, space } from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";

type ButtonVariant = "primary" | "secondary" | "danger" | "neutral" | "ghost" | "ghostAccent" | "gold";

const CONTENT_COLOR: Readonly<Record<ButtonVariant, { text: string; spinner: string }>> = {
  primary: { text: colors.background, spinner: colors.background },
  secondary: { text: colors.text, spinner: colors.accent },
  danger: { text: colors.danger, spinner: colors.danger },
  neutral: { text: colors.background, spinner: colors.background },
  ghost: { text: colors.textMuted, spinner: colors.textMuted },
  ghostAccent: { text: colors.accent, spinner: colors.accent },
  gold: { text: colors.background, spinner: colors.background },
};

/** Filled buttons fire a light tap; text-only ones stay silent, like links. */
const DEFAULT_HAPTIC: Readonly<Record<ButtonVariant, HapticKind | undefined>> = {
  primary: "light",
  secondary: "light",
  danger: "medium",
  neutral: "light",
  ghost: undefined,
  ghostAccent: undefined,
  gold: "light",
};

export const BUTTON_HEIGHT = 52;
const COMPACT_HEIGHT = MIN_TOUCH_SIZE;

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  /** 44 pt tall, for a button inside a card or a row. */
  compact?: boolean;
  /** Overrides the variant's default tap. */
  haptic?: HapticKind | null;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  compact = false,
  haptic,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const inactive = disabled || loading;
  const content = CONTENT_COLOR[variant];
  const tap = haptic === null ? undefined : (haptic ?? DEFAULT_HAPTIC[variant]);

  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      haptic={tap}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={[styles.base, compact && styles.compact, styles[variant]]}
      pressedStyle={styles[`${variant}Pressed` as const]}
    >
      {loading ? (
        <ActivityIndicator color={content.spinner} />
      ) : (
        <AppText variant="bodyStrong" numberOfLines={2} style={[styles.label, { color: content.text }]}>
          {label}
        </AppText>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: BUTTON_HEIGHT,
    paddingHorizontal: space[5],
    paddingVertical: space[2],
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  compact: { minHeight: COMPACT_HEIGHT, paddingHorizontal: space[4], borderRadius: radius.sm },
  label: { textAlign: "center" },
  primary: { backgroundColor: colors.accent },
  primaryPressed: { backgroundColor: colors.accentDeep },
  secondary: { backgroundColor: colors.raised },
  secondaryPressed: { backgroundColor: colors.borderStrong },
  danger: { backgroundColor: "transparent", borderColor: colors.danger, borderWidth: 1 },
  dangerPressed: { backgroundColor: colors.raised },
  neutral: { backgroundColor: colors.text },
  neutralPressed: { backgroundColor: colors.textMuted },
  ghost: { backgroundColor: "transparent" },
  ghostPressed: { backgroundColor: colors.surface },
  ghostAccent: { backgroundColor: "transparent" },
  ghostAccentPressed: { backgroundColor: colors.surface },
  gold: { backgroundColor: colors.gold },
  goldPressed: { opacity: 0.9 },
});
