import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { colors, DISABLED_OPACITY, MIN_TOUCH_SIZE, PRESSED_OPACITY, radius, space } from "../tokens";
import { AppText } from "./AppText";

export interface NoticeAction {
  label: string;
  onPress(): void;
  /** link: mono text under the body; button: full-width bar at the foot of the card. */
  kind: "link" | "button";
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export interface NoticeProps {
  tone: "accent" | "gold";
  title: string;
  eyebrow?: string;
  body?: string;
  /** Drawn at the left of the text, such as a scene thumbnail. */
  leading?: ReactNode;
  action?: NoticeAction;
}

const TONE_COLOR = { accent: colors.accent, gold: colors.gold } as const;

/** Card with a colored border that tells something about the day, with an optional action. */
export function Notice({ tone, title, eyebrow, body, leading, action }: NoticeProps) {
  const toneColor = TONE_COLOR[tone];
  const inactive = action ? Boolean(action.disabled || action.loading) : false;

  return (
    <View style={[styles.card, { borderColor: toneColor }]}>
      <View style={styles.top}>
        {leading}
        <View style={styles.text}>
          {eyebrow ? (
            <AppText variant="label" style={[styles.upper, { color: toneColor }]}>
              {eyebrow}
            </AppText>
          ) : null}
          <AppText variant="bodyStrong">{title}</AppText>
          {body ? (
            <AppText variant="small" tone="muted">
              {body}
            </AppText>
          ) : null}
          {action?.kind === "link" ? (
            <Pressable
              onPress={action.onPress}
              disabled={inactive}
              accessibilityRole="button"
              accessibilityLabel={action.accessibilityLabel ?? action.label}
              aria-busy={action.loading}
              style={({ pressed }) => [styles.link, pressed && styles.pressed, inactive && styles.disabled]}
            >
              {action.loading ? (
                <ActivityIndicator color={colors.accent} />
              ) : (
                <AppText variant="label" tone="accent" style={styles.upper}>
                  {action.label}
                </AppText>
              )}
            </Pressable>
          ) : null}
        </View>
      </View>
      {action?.kind === "button" ? (
        <Pressable
          onPress={action.onPress}
          disabled={inactive}
          accessibilityRole="button"
          accessibilityLabel={action.accessibilityLabel ?? action.label}
          aria-busy={action.loading}
          style={({ pressed }) => [styles.button, pressed && styles.pressed, inactive && styles.disabled]}
        >
          {action.loading ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <AppText variant="bodyStrong" style={styles.buttonLabel}>
              {action.label}
            </AppText>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  top: { flexDirection: "row", gap: space[3], padding: space[3] + 2 },
  text: { flex: 1, minWidth: 0, gap: space[1] },
  upper: { textTransform: "uppercase" },
  link: { alignSelf: "flex-start", minHeight: MIN_TOUCH_SIZE, justifyContent: "center" },
  button: {
    minHeight: MIN_TOUCH_SIZE,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[4],
    backgroundColor: colors.accent,
  },
  buttonLabel: { color: colors.background },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
});
