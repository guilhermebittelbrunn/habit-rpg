import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { LocalDate, PlannedQuest } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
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
    <Card>
      <SectionLabel>{t("journeySummary.weekLabel")}</SectionLabel>
      {quests.map((quest) => {
        const name = text.questName(quest.questId);
        return (
          <View key={quest.questId} style={styles.quest}>
            <View style={styles.title}>
              <AppText variant="bodyStrong" style={styles.name}>
                {name}
              </AppText>
              <AppText variant="label" tone="accent">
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
              <AppText variant="label" tone="muted">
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
  quest: { gap: space[2], marginTop: space[2] },
  title: { flexDirection: "row", alignItems: "center", gap: space[2] },
  name: { flex: 1 },
});
