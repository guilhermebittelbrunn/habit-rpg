import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { ADVANCE_MIN_RATE, GRADUATION_MIN_AUTOMATICITY, GRADUATION_WEEKS } from "@/engine/constants";
import type { FormedHabit } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { CheckIcon } from "@/ui/icons/QuestIcons";
import { colors, space } from "@/ui/tokens";
import { calendarDate } from "../insight/useInsightText";

const PERCENT = 100;
const CHECK_SIZE = 18;
const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

export interface FormedHabitListProps {
  formed: readonly FormedHabit[];
  /** Short line beside the title, like the reset type and focus. */
  meta?: string;
}

export function FormedHabitList({ formed, meta }: FormedHabitListProps) {
  const { t } = useTranslation();

  return (
    <Card style={styles.block}>
      <View style={styles.header}>
        <SectionLabel>{t("profile.formed.label")}</SectionLabel>
        {meta ? (
          <AppText variant="small" tone="muted">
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
        <View>
          {formed.map((habit, index) => {
            const quest = t(`quests.${habit.questId}.name`);
            const date = { date: calendarDate(habit.graduatedOn), formatParams: { date: DATE_FORMAT } };
            return (
              <View
                key={habit.questId}
                style={[styles.item, index > 0 && styles.divided]}
                accessible
                accessibilityLabel={t("profile.formed.itemA11y", { quest, ...date })}
              >
                <CheckIcon color={colors.success} size={CHECK_SIZE} />
                <View style={styles.itemText}>
                  <AppText variant="bodyStrong">{quest}</AppText>
                  <AppText variant="small" tone="muted">
                    {t("profile.formed.since", date)}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
  header: { gap: space[1] },
  item: { flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[3] },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  itemText: { flex: 1, minWidth: 0, gap: space[1] },
});
