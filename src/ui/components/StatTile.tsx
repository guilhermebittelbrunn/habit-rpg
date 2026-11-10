import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { colors, radius, space } from "../tokens";
import { AppText } from "./AppText";

export interface StatTileProps {
  label: string;
  value: string;
  accessibilityLabel?: string;
  children?: ReactNode;
}

export function StatTile({ label, value, accessibilityLabel, children }: StatTileProps) {
  return (
    <View style={styles.tile}>
      <View accessible accessibilityLabel={accessibilityLabel ?? `${label}: ${value}`}>
        <AppText variant="label" tone="muted" numberOfLines={1} style={styles.label}>
          {label}
        </AppText>
        <AppText variant="heading">{value}</AppText>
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
});
