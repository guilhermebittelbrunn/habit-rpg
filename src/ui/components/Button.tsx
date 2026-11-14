import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import { colors, DISABLED_OPACITY, MIN_TOUCH_SIZE, PRESSED_OPACITY, radius, space } from "../tokens";
import { AppText } from "./AppText";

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

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const inactive = disabled || loading;
  const content = CONTENT_COLOR[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        inactive && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={content.spinner} />
      ) : (
        <AppText variant="bodyStrong" style={{ color: content.text }}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: space[5],
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
  danger: { backgroundColor: colors.surface, borderColor: colors.danger, borderWidth: 1 },
  neutral: { backgroundColor: colors.text },
  ghost: { backgroundColor: "transparent" },
  ghostAccent: { backgroundColor: "transparent" },
  gold: { backgroundColor: colors.gold },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
});
