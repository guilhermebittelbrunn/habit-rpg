import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { ADVANCE_MIN_RATE, GRADUATION_MIN_AUTOMATICITY, GRADUATION_WEEKS } from "@/engine/constants";
import type { FormedHabit } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors, space } from "@/ui/tokens";
import { calendarDate } from "../insight/useInsightText";

const PERCENT = 100;
const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

export interface FormedHabitListProps {
  formed: readonly FormedHabit[];
  /** Short line beside the title, like the reset type and focus. */
  meta?: string;
}

export function FormedHabitList({ formed, meta }: FormedHabitListProps) {
  const { t } = useTranslation();

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <SectionLabel>{t("profile.formed.label")}</SectionLabel>
        {meta ? (
          <AppText variant="label" tone="muted" style={styles.meta}>
            {meta}
          </AppText>
        ) : null}
      </View>
      {formed.length === 0 ? (
        <AppText tone="muted">
          {t("profile.formed.empty", {
            min: GRADUATION_MIN_AUTOMATICITY,
            weeks: GRADUATION_WEEKS,
            percent: Math.round(ADVANCE_MIN_RATE * PERCENT),
          })}
        </AppText>
      ) : (
        formed.map((habit) => {
          const quest = t(`quests.${habit.questId}.name`);
          const date = { date: calendarDate(habit.graduatedOn), formatParams: { date: DATE_FORMAT } };
          return (
            <View
              key={habit.questId}
              style={styles.item}
              accessible
              accessibilityLabel={t("profile.formed.itemA11y", { quest, ...date })}
            >
              <AppText variant="bodyStrong">{quest}</AppText>
              <AppText variant="label" tone="muted">
                {t("profile.formed.since", date)}
              </AppText>
            </View>
          );
        })
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderColor: colors.gold },
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    columnGap: space[2],
    rowGap: space[1],
  },
  meta: { textTransform: "uppercase" },
  item: { gap: space[1] },
});
