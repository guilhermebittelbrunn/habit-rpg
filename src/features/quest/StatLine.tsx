import { Fragment } from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { colors, space } from "@/ui/tokens";

export interface StatCell {
  key: string;
  label: string;
  value: string;
  accessibilityLabel?: string;
  /** Gold for XP. */
  tone?: "default" | "gold";
}

export interface StatLineProps {
  cells: readonly StatCell[];
}

/** Numbers side by side in one row, split by thin rules instead of a box around each. */
export function StatLine({ cells }: StatLineProps) {
  return (
    <View style={styles.line}>
      {cells.map((cell, index) => (
        <Fragment key={cell.key}>
          {index > 0 ? <View style={styles.rule} {...hiddenFromAccessibility} /> : null}
          <View
            accessible
            accessibilityLabel={cell.accessibilityLabel ?? `${cell.label}: ${cell.value}`}
            style={[styles.cell, index === 0 && styles.first, index === cells.length - 1 && styles.last]}
          >
            <AppText variant="label" tone="muted" numberOfLines={1} style={styles.upper}>
              {cell.label}
            </AppText>
            <AppText variant="heading" tone={cell.tone === "gold" ? "gold" : "default"}>
              {cell.value}
            </AppText>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "stretch" },
  cell: { flex: 1, minWidth: 0, gap: space[1], paddingHorizontal: space[3] },
  first: { paddingLeft: 0 },
  last: { paddingRight: 0 },
  rule: { width: StyleSheet.hairlineWidth, backgroundColor: colors.borderStrong },
  upper: { textTransform: "uppercase" },
});
