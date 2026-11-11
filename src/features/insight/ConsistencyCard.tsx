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

  return (
    <Card>
      <View style={styles.header}>
        <SectionLabel>{text.label}</SectionLabel>
        <AppText variant="heading" {...hiddenFromAccessibility}>
          {text.rate}
        </AppText>
      </View>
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
          <AppText variant="label" tone="muted" style={styles.label}>
            {text.firstLabel}
          </AppText>
        ) : null}
        <AppText variant="label" tone="muted" style={styles.label}>
          {text.lastLabel}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space[2] },
  labels: { flexDirection: "row", justifyContent: "space-between", gap: space[2] },
  lastOnly: { justifyContent: "flex-end" },
  label: { textTransform: "uppercase" },
});
