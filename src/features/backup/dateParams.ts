import type { LocalDate } from "@/engine/types";
import { calendarDate } from "../insight/useInsightText";

// With the year: a backup may hold more than one year of history.
const BACKUP_DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/**
 * Interpolation for texts with `{{name, datetime}}`: each value is a local day or an instant, shown as the
 * device's calendar day.
 */
export function backupDates(values: Record<string, LocalDate | Date>) {
  const dates: Record<string, Date> = {};
  const formatParams: Record<string, Intl.DateTimeFormatOptions> = {};
  for (const [name, value] of Object.entries(values)) {
    dates[name] = typeof value === "string" ? calendarDate(value) : value;
    formatParams[name] = BACKUP_DATE_FORMAT;
  }
  return { ...dates, formatParams };
}
