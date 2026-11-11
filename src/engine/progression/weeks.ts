import { addDays, daysBetween } from "../calendar";
import { BUILDING_LAST_DAY, DAYS_PER_WEEK, FOUNDATION_LAST_DAY, PROGRAM_DAYS } from "../constants";
import type {
  DayOffset,
  LocalDate,
  ProgramInfo,
  ProgramPhase,
  ProgramQuest,
  WeekItem,
  WeekPlan,
} from "../types";
import { invalidProgress } from "./validate";

export function programDayNumber(startDate: LocalDate, date: LocalDate): number {
  return daysBetween(startDate, date) + 1;
}

export function programWeekOf(startDate: LocalDate, date: LocalDate): number {
  return Math.floor(daysBetween(startDate, date) / DAYS_PER_WEEK) + 1;
}

export function weekStartDate(startDate: LocalDate, weekNumber: number): LocalDate {
  return addDays(startDate, (weekNumber - 1) * DAYS_PER_WEEK);
}

export function lastWeekNumber(program: ProgramInfo): number {
  return programWeekOf(program.startDate, program.endDate);
}

/** Days left before Day 1; 0 on Day 1 and after. */
export function daysUntilStart(program: ProgramInfo, today: LocalDate): number {
  return Math.max(0, daysBetween(today, program.startDate));
}

export function isInProgram(program: ProgramInfo, date: LocalDate): boolean {
  return date >= program.startDate && date <= program.endDate;
}

export function validateWeekNumber(program: ProgramInfo, weekNumber: number): void {
  if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > lastWeekNumber(program)) {
    throw invalidProgress("weekNumber");
  }
}

/** Days of the week, cut at Day 66. */
export function weekDates(program: ProgramInfo, weekNumber: number): LocalDate[] {
  const start = weekStartDate(program.startDate, weekNumber);
  return Array.from({ length: DAYS_PER_WEEK }, (_, offset) => addDays(start, offset)).filter((date) =>
    isInProgram(program, date),
  );
}

/** Last day of a week, cut at Day 66. */
export function weekLastDay(program: ProgramInfo, weekNumber: number): LocalDate {
  const dates = weekDates(program, weekNumber);
  return dates[dates.length - 1] ?? weekStartDate(program.startDate, weekNumber);
}

/** Week offset of a date, counted from the program's start weekday. */
export function dayOffsetOf(program: ProgramInfo, date: LocalDate): DayOffset {
  return ((daysBetween(program.startDate, date) % DAYS_PER_WEEK) + DAYS_PER_WEEK) % DAYS_PER_WEEK;
}

/** Dates of the item's days in the given week, cut at Day 66. */
export function itemDates(program: ProgramInfo, weekNumber: number, item: WeekItem): LocalDate[] {
  const start = weekStartDate(program.startDate, weekNumber);
  return item.days.map((offset) => addDays(start, offset)).filter((date) => isInProgram(program, date));
}

/**
 * Plan in force during a week: the week itself or, when its review has not happened yet, the latest week
 * before it. Without a review the next week repeats the last one.
 */
export function weekInForce(weeks: readonly WeekPlan[], weekNumber: number): WeekPlan | null {
  let found: WeekPlan | null = null;
  for (const week of weeks) {
    if (week.weekNumber <= weekNumber && (found === null || week.weekNumber > found.weekNumber)) found = week;
  }
  return found;
}

export function questWeekNumber(program: ProgramInfo, quest: ProgramQuest, weekNumber: number): number {
  return weekNumber - programWeekOf(program.startDate, quest.startDate) + 1;
}

/** A quest counts on a day from its start until the day its status left `active`. */
export function isQuestLiveOn(quest: ProgramQuest, date: LocalDate): boolean {
  if (date < quest.startDate) return false;
  if (quest.status === "active") return true;
  return quest.statusSince !== null && date <= quest.statusSince;
}

export function programPhase(dayNumber: number): ProgramPhase {
  if (dayNumber <= FOUNDATION_LAST_DAY) return "foundation";
  if (dayNumber <= BUILDING_LAST_DAY) return "building";
  if (dayNumber <= PROGRAM_DAYS) return "consolidation";
  return "after";
}
