import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { LocalDate, PlannedQuest } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors, space } from "@/ui/tokens";
import { usePlanText } from "./usePlanText";
import { WeekOneDays } from "./WeekOneDays";

export interface WeekOneCardProps {
  startDate: LocalDate;
  quests: readonly PlannedQuest[];
}

/** Every quest of the plan with its times and days in week 1, from the chosen Day 1. */
export function WeekOneCard({ startDate, quests }: WeekOneCardProps) {
  const { t } = useTranslation();
  const text = usePlanText();

  return (
    <Card style={styles.card}>
      <SectionLabel>{t("journeySummary.weekLabel")}</SectionLabel>
      {quests.map((quest, index) => {
        const name = text.questName(quest.questId);
        return (
          <View key={quest.questId} style={[styles.quest, index > 0 && styles.divided]}>
            <View style={styles.title}>
              <AppText variant="bodyStrong" style={styles.name}>
                {name}
              </AppText>
              <AppText variant="numeric" tone="accent">
                {t("journeySummary.frequency", { count: quest.frequency })}
              </AppText>
            </View>
            <WeekOneDays
              startDate={startDate}
              days={quest.days}
              questName={name}
              frequency={quest.frequency}
            />
            {quest.flexible ? (
              <AppText variant="small" tone="muted">
                {t("ifThen.flexible")}
              </AppText>
            ) : null}
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: space[5], gap: space[4] },
  quest: { gap: space[2] },
  divided: { paddingTop: space[4], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  title: { flexDirection: "row", alignItems: "center", gap: space[2] },
  name: { flex: 1, minWidth: 0 },
});
