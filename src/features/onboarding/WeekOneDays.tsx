import { useTranslation } from "react-i18next";
import { weekOneDays } from "@/engine/planner";
import type { DayOffset, LocalDate } from "@/engine/types";
import { CalendarGrid } from "@/ui/components/CalendarGrid";
import { RECENT_DAY_CELL_SIZE } from "@/ui/tokens";
import { calendarDate } from "../insight/useInsightText";

const COLUMN_FORMAT: Intl.DateTimeFormatOptions = { weekday: "narrow" };
const SPOKEN_FORMAT: Intl.DateTimeFormatOptions = { weekday: "long" };

export interface WeekOneDaysProps {
  startDate: LocalDate;
  days: readonly DayOffset[];
  questName: string;
  frequency: number;
}

/** The quest's days in week 1, from Day 1, as one row of seven. */
export function WeekOneDays({ startDate, days, questName, frequency }: WeekOneDaysProps) {
  const { t } = useTranslation();
  const week = weekOneDays(startDate, days);
  const weekday = (date: LocalDate, format: Intl.DateTimeFormatOptions) =>
    t("ifThen.weekday", { date: calendarDate(date), formatParams: { date: format } });
  const scheduled = week.filter((day) => day.scheduled).map((day) => weekday(day.date, SPOKEN_FORMAT));

  return (
    <CalendarGrid
      columnLabels={week.map((day) => weekday(day.date, COLUMN_FORMAT))}
      cellMaxSize={RECENT_DAY_CELL_SIZE}
      rows={[
        {
          key: "week-one",
          accessibilityLabel: t("ifThen.daysA11y", {
            quest: questName,
            count: frequency,
            days: scheduled.join(", "),
          }),
          cells: week.map((day) => ({ key: day.date, state: day.scheduled ? "done" : "off" })),
        },
      ]}
    />
  );
}
