import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { colors, radius, space } from "../tokens";
import { AppText } from "./AppText";

export interface StatTileProps {
  label: string;
  value: string;
  accessibilityLabel?: string;
  /** Gold for XP, accent for something that asks for action. */
  tone?: "default" | "gold" | "accent";
  /** Drawn before the value, on the same line. */
  icon?: ReactNode;
  children?: ReactNode;
}

export function StatTile({
  label,
  value,
  accessibilityLabel,
  tone = "default",
  icon,
  children,
}: StatTileProps) {
  const valueText = (
    <AppText
      variant="heading"
      style={[styles.value, tone === "gold" && styles.gold, tone === "accent" && styles.accent]}
    >
      {value}
    </AppText>
  );
  return (
    <View style={styles.tile}>
      <View accessible accessibilityLabel={accessibilityLabel ?? `${label}: ${value}`}>
        <AppText variant="label" tone="muted" numberOfLines={1} style={styles.label}>
          {label}
        </AppText>
        {icon ? (
          <View style={styles.valueRow}>
            {icon}
            {valueText}
          </View>
        ) : (
          valueText
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: 0,
    gap: space[2],
    padding: space[3],
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  label: { textTransform: "uppercase", marginBottom: space[1] },
  valueRow: { flexDirection: "row", alignItems: "center", gap: space[1] },
  value: { flexShrink: 1 },
  gold: { color: colors.gold },
  accent: { color: colors.accent },
});
