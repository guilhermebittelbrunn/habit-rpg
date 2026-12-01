import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { colors, radius, space } from "../tokens";
import { AppText } from "./AppText";

export interface LedgerStat {
  /** Stable key for the column. */
  id: string;
  label: string;
  value: string;
  /** `number` sets the value in the large tabular face; `text` is for a name that may wrap. */
  kind?: "number" | "text";
  /** Gold for XP and levels, accent for what asks for action. */
  tone?: "default" | "gold" | "accent";
  /** Drawn before the value, on the same line. */
  icon?: ReactNode;
  /** A short line under the value. */
  detail?: string;
  /** Read instead of "label: value" (and the detail). */
  accessibilityLabel?: string;
}

export interface StatLedgerProps {
  stats: readonly LedgerStat[];
  align?: "start" | "center";
  /** Drawn under the numbers, past a thin line, in the same block. */
  footer?: ReactNode;
}

const VALUE_TONE = { default: "default", gold: "gold", accent: "accent" } as const;

/**
 * Numbers side by side in one block, split by thin lines instead of a box each, like a ledger row. The footer
 * shares the block, so a celebration or a review keeps one surface for what it counts.
 */
export function StatLedger({ stats, align = "start", footer }: StatLedgerProps) {
  const centered = align === "center";
  return (
    <View style={styles.block}>
      <View style={styles.row}>
        {stats.map((stat, index) => {
          const number = (stat.kind ?? "number") === "number";
          const read = stat.detail
            ? `${stat.label}: ${stat.value}. ${stat.detail}`
            : `${stat.label}: ${stat.value}`;
          return (
            <View
              key={stat.id}
              accessible
              accessibilityLabel={stat.accessibilityLabel ?? read}
              style={[styles.column, index > 0 && styles.divided, centered && styles.centered]}
            >
              <AppText variant="label" tone="muted" numberOfLines={1} style={styles.label}>
                {stat.label}
              </AppText>
              <View style={[styles.valueRow, centered && styles.centeredRow]}>
                {stat.icon}
                <AppText
                  variant={number ? "numericLarge" : "bodyStrong"}
                  tone={VALUE_TONE[stat.tone ?? "default"]}
                  numberOfLines={number ? undefined : 2}
                  style={styles.value}
                >
                  {stat.value}
                </AppText>
              </View>
              {stat.detail ? (
                <AppText variant="small" tone="muted" style={centered && styles.centerText}>
                  {stat.detail}
                </AppText>
              ) : null}
            </View>
          );
        })}
      </View>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: "hidden" },
  row: { flexDirection: "row" },
  column: {
    flex: 1,
    minWidth: 0,
    gap: space[1],
    paddingHorizontal: space[3],
    paddingVertical: space[4],
  },
  divided: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.border },
  centered: { alignItems: "center", paddingHorizontal: space[2] },
  label: { textTransform: "uppercase" },
  valueRow: { flexDirection: "row", alignItems: "center", gap: space[1] + 2 },
  centeredRow: { justifyContent: "center" },
  value: { flexShrink: 1 },
  centerText: { textAlign: "center" },
  footer: {
    gap: space[2],
    paddingHorizontal: space[4],
    paddingVertical: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
