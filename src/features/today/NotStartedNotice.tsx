import { useTranslation } from "react-i18next";
import { PROGRAM_DAYS } from "@/engine/constants";
import type { LocalDate } from "@/engine/types";
import { Notice } from "@/ui/components/Notice";
import { calendarDate } from "../insight/useInsightText";

const DATE_FORMAT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

export interface NotStartedNoticeProps {
  startsIn: number;
  startDate: LocalDate;
  endDate: LocalDate;
}

/** When a program picked to start later begins, while today is still before its Day 1. */
export function NotStartedNotice({ startsIn, startDate, endDate }: NotStartedNoticeProps) {
  const { t } = useTranslation();
  const format = (date: LocalDate) =>
    t("today.nav.date", { date: calendarDate(date), formatParams: { date: DATE_FORMAT } });

  return (
    <Notice
      tone="gold"
      title={t("today.notStarted.title", { count: startsIn })}
      body={t("today.notStarted.body", { start: format(startDate), day: PROGRAM_DAYS, end: format(endDate) })}
    />
  );
}
