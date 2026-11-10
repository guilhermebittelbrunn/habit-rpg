import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { HealthReading } from "@/state/onboarding";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { space } from "@/ui/tokens";

export interface HealthSummaryCardProps {
  reading: HealthReading;
}

export function HealthSummaryCard({ reading }: HealthSummaryCardProps) {
  const { t } = useTranslation();
  const { avgDailySteps, workoutsPerWeek, avgSleepHours } = reading.window;
  const wakeTime = reading.sleepWindow.sleep?.medianWakeTime ?? null;
  const missing = t("healthRead.missing");
  const rows = [
    {
      key: "steps",
      label: t("healthRead.steps"),
      value: avgDailySteps === null ? missing : t("healthRead.stepsValue", { value: avgDailySteps }),
    },
    {
      key: "workouts",
      label: t("healthRead.workouts"),
      value: workoutsPerWeek === null ? missing : t("healthRead.workoutsValue", { value: workoutsPerWeek }),
    },
    {
      key: "sleep",
      label: t("healthRead.sleep"),
      value: avgSleepHours === null ? missing : t("healthRead.sleepValue", { value: avgSleepHours }),
    },
    { key: "wake", label: t("healthRead.wakeTime"), value: wakeTime ?? missing },
  ];

  return (
    <Card>
      {rows.map((row) => (
        <View
          key={row.key}
          style={styles.row}
          accessible
          accessibilityLabel={t("healthRead.rowA11y", { label: row.label, value: row.value })}
        >
          <AppText tone="muted" style={styles.label}>
            {row.label}
          </AppText>
          <AppText variant="bodyStrong">{row.value}</AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
    paddingVertical: space[1],
  },
  label: { flex: 1 },
});
