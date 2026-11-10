import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { CALENDAR_DAY_STATUSES, type LocalDate, type QuestCalendar, type QuestId } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { CalendarCell, CalendarGrid } from "@/ui/components/CalendarGrid";
import { Card } from "@/ui/components/Card";
import { Chip } from "@/ui/components/Chip";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { LEGEND_SWATCH_SIZE, space } from "@/ui/tokens";
import { ChartLegend } from "./ChartLegend";
import { useInsightText } from "./useInsightText";

export interface QuestHistoryProps {
  questIds: readonly QuestId[];
  selected: QuestId;
  onSelect(questId: QuestId): void;
  calendar: QuestCalendar;
  startDate: LocalDate;
}

export function QuestHistory({ questIds, selected, onSelect, calendar, startDate }: QuestHistoryProps) {
  const { t } = useTranslation();
  const text = useInsightText();

  return (
    <Card>
      <SectionLabel>{t("insight.history.label")}</SectionLabel>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {questIds.map((questId) => {
          const name = text.questName(questId);
          return (
            <Chip
              key={questId}
              label={name}
              selected={questId === selected}
              accessibilityRole="radio"
              accessibilityLabel={t("insight.history.pickA11y", { quest: name })}
              onPress={() => onSelect(questId)}
            />
          );
        })}
      </View>
      <CalendarGrid
        columnLabels={text.weekdayLabels(startDate)}
        rows={calendar.weeks.map((week) => ({
          key: `week-${week.weekNumber}`,
          label: text.weekRowLabel(week),
          accessibilityLabel: text.weekRowA11y(week),
          cells: week.days.map((day) => ({ key: day.date, state: day.status })),
        }))}
      />
      <AppText variant="bodyStrong">
        {t("insight.history.summary", { done: calendar.done, missed: calendar.missed })}
      </AppText>
      <ChartLegend
        items={CALENDAR_DAY_STATUSES.map((status) => ({
          key: status,
          label: t(`insight.history.legend.${status}`),
          swatch: <CalendarCell state={status} size={LEGEND_SWATCH_SIZE} />,
        }))}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
