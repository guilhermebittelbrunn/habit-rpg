import { StyleSheet, View } from "react-native";
import type { DailyConsistency } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { ConsistencyBars } from "@/ui/components/ConsistencyBars";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
import { useInsightText } from "./useInsightText";

export interface ConsistencyCardProps {
  consistency: DailyConsistency;
}

export function ConsistencyCard({ consistency }: ConsistencyCardProps) {
  const text = useInsightText().consistency(consistency);
  const hasToday = consistency.days.some((day) => day.open);

  return (
    <Card style={styles.block}>
      <View style={styles.header}>
        <SectionLabel>{text.label}</SectionLabel>
        <AppText variant="numericLarge" {...hiddenFromAccessibility}>
          {text.rate}
        </AppText>
      </View>
      <View style={styles.chart}>
        <ConsistencyBars
          bars={consistency.days.map((day) => ({
            key: day.date,
            ratio: day.percent === null ? null : day.done / day.scheduled,
            open: day.open,
          }))}
          accessibilityLabel={text.accessibilityLabel}
        />
        <View style={[styles.labels, !text.firstLabel && styles.lastOnly]} {...hiddenFromAccessibility}>
          {text.firstLabel ? (
            <AppText variant="small" tone="muted" style={styles.tabular}>
              {text.firstLabel}
            </AppText>
          ) : null}
          <AppText
            variant={hasToday ? "smallStrong" : "small"}
            tone={hasToday ? "accent" : "muted"}
            style={styles.tabular}
          >
            {text.lastLabel}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[4] },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space[2] },
  chart: { gap: space[1] },
  labels: { flexDirection: "row", justifyContent: "space-between", gap: space[2] },
  lastOnly: { justifyContent: "flex-end" },
  tabular: { fontVariant: ["tabular-nums"] },
});
