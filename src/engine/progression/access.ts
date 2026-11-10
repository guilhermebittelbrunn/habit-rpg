import { daysBetween } from "../calendar";
import { EDITABLE_PAST_DAYS } from "../constants";
import type { DayAccess, LocalDate, ProgramInfo } from "../types";
import { invalidProgress, validateLocalDate, validateProgram } from "./validate";
import { isInProgram } from "./weeks";

/** What can be done on a day of the program, seen from today. */
export function dayAccess(program: ProgramInfo, today: LocalDate, date: LocalDate): DayAccess {
  validateProgram(program);
  validateLocalDate(today);
  validateLocalDate(date);
  if (!isInProgram(program, date)) return "outside";
  const daysAgo = daysBetween(date, today);
  if (daysAgo === 0) return "today";
  if (daysAgo < 0) return "future";
  return daysAgo <= EDITABLE_PAST_DAYS ? "yesterday" : "past";
}

/** Completing, undoing and skipping are open on today and yesterday only. */
export function isEditableDay(access: DayAccess): boolean {
  return access === "today" || access === "yesterday";
}

export function canCheckIn(access: DayAccess): boolean {
  return access === "today";
}

/** Throws `INVALID_PROGRESS_INPUT` on `date` when the day no longer accepts changes, as at midnight. */
export function requireEditableDay(program: ProgramInfo, today: LocalDate, date: LocalDate): void {
  if (!isEditableDay(dayAccess(program, today, date))) throw invalidProgress("date");
}
