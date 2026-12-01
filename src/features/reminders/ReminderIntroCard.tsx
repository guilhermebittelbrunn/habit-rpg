import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { DAILY_REMINDER_WEEKS, RESCUE_AFTER_MISSES } from "@/engine/constants";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { space } from "@/ui/tokens";

const POINTS = ["daily", "rescue", "local"] as const;

/** What the reminders do, in three numbered points; the numbers are skipped by the screen reader. */
export function ReminderIntroCard() {
  const { t } = useTranslation();

  return (
    <Card style={styles.card}>
      {POINTS.map((point, index) => (
        <View key={point} style={styles.point}>
          <AppText variant="numeric" tone="accent" style={styles.number} {...hiddenFromAccessibility}>
            {String(index + 1).padStart(2, "0")}
          </AppText>
          <AppText style={styles.text}>
            {t(`notifPermission.points.${point}`, {
              weeks: DAILY_REMINDER_WEEKS,
              misses: RESCUE_AFTER_MISSES,
            })}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: space[5], gap: space[4] },
  point: { flexDirection: "row", gap: space[3] },
  number: { paddingTop: space[1] / 2 },
  text: { flex: 1 },
});
