import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { addDays } from "@/engine/calendar";
import { DAYS_PER_WEEK } from "@/engine/constants";
import { CALENDAR_DAY_STATUSES, type CalendarMonth } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { CalendarCell, CalendarGrid } from "@/ui/components/CalendarGrid";
import { Card } from "@/ui/components/Card";
import { IconButton } from "@/ui/components/IconButton";
import { ChevronLeftIcon, ChevronRightIcon } from "@/ui/icons/ChevronIcons";
import { CALENDAR_MONTH_CELL_MAX_SIZE, colors, LEGEND_SWATCH_SIZE, space } from "@/ui/tokens";
import { ChartLegend } from "../insight/ChartLegend";
import { useQuestDetailText } from "./useQuestDetailText";

export interface QuestMonthCardProps {
  months: readonly CalendarMonth[];
  initialMonth: number;
}

/** One month of the quest at a time, with arrows to the months around it. */
export function QuestMonthCard({ months, initialMonth }: QuestMonthCardProps) {
  const { t } = useTranslation();
  const text = useQuestDetailText();
  const [index, setIndex] = useState(initialMonth);
  const month = months[index];
  if (!month) return null;
  const isFirst = index === 0;
  const isLast = index === months.length - 1;
  const columnDates = Array.from({ length: DAYS_PER_WEEK }, (_, offset) =>
    addDays(month.firstRowStart, offset),
  );

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <IconButton
          accessibilityLabel={t("quest.history.previousMonth")}
          disabled={isFirst}
          onPress={() => setIndex(index - 1)}
        >
          <ChevronLeftIcon color={colors.text} />
        </IconButton>
        <AppText variant="bodyStrong" accessibilityRole="header" style={styles.title}>
          {text.monthTitle(month)}
        </AppText>
        <IconButton
          accessibilityLabel={t("quest.history.nextMonth")}
          disabled={isLast}
          onPress={() => setIndex(index + 1)}
        >
          <ChevronRightIcon color={colors.text} />
        </IconButton>
      </View>
      <CalendarGrid
        columnLabels={text.weekdays(columnDates)}
        cellMaxSize={CALENDAR_MONTH_CELL_MAX_SIZE}
        rows={month.weeks.map((row, rowIndex) => ({
          key: `${month.month}-${rowIndex}`,
          accessibilityLabel: text.monthRowA11y(row),
          cells: row.map((day) =>
            day ? { key: day.date, state: day.status, label: String(day.dayOfMonth) } : null,
          ),
        }))}
      />
      <ChartLegend
        items={CALENDAR_DAY_STATUSES.map((status) => ({
          key: status,
          label: t(`quest.history.legend.${status}`),
          swatch: <CalendarCell state={status} size={LEGEND_SWATCH_SIZE} />,
        }))}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space[3] },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { flex: 1, textAlign: "center" },
});
