import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { GoalDisplay, QuestId, QuestWeekGoal } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
import { useQuestDetailText } from "./useQuestDetailText";

export interface QuestWeekGoalsProps {
  questId: QuestId;
  display: GoalDisplay;
  weeks: readonly QuestWeekGoal[];
}

/** The goal of each week of the quest, the current one highlighted. */
export function QuestWeekGoals({ questId, display, weeks }: QuestWeekGoalsProps) {
  const { t } = useTranslation();
  const text = useQuestDetailText();

  return (
    <Card>
      <SectionLabel>{t("quest.history.weeksLabel")}</SectionLabel>
      {weeks.length === 0 ? <AppText tone="muted">{t("quest.history.weeksEmpty")}</AppText> : null}
      {weeks.map((week) => (
        <View
          key={week.weekNumber}
          accessible
          accessibilityLabel={text.weekGoalA11y(questId, display, week)}
          style={styles.row}
        >
          <AppText tone={week.inProgress ? "accent" : "default"} style={styles.week}>
            {text.weekGoalLabel(week)}
          </AppText>
          <AppText variant="label" tone={week.inProgress ? "accent" : "muted"} style={styles.goal}>
            {text.weekGoalValue(questId, display, week)}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[1] },
  week: { flexShrink: 0 },
  goal: { flex: 1, textAlign: "right" },
});
