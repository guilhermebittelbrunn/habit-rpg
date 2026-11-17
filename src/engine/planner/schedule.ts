import { addDays, weekdayOf } from "../calendar";
import {
  AVAILABLE_DAYS_START_MARGIN,
  DAYS_PER_WEEK,
  MIN_WEEKLY_FREQUENCY,
  WAKE_QUEST,
  WORKING_WEEKDAYS,
} from "../constants";
import type { DayOffset, LocalDate, Quest, WeekOneDay } from "../types";

const WEEK_OFFSETS: readonly DayOffset[] = Array.from({ length: DAYS_PER_WEEK }, (_, offset) => offset);

/**
 * Quests below 7× in the catalog fall only on the S12 days. The daily ones run every day, and so does the wake
 * time, whose 6× only leaves out Day 1.
 */
export function followsAvailableWeekdays(quest: Quest): boolean {
  return quest.frequency.target < DAYS_PER_WEEK && quest.id !== WAKE_QUEST;
}

/** Offsets of the first week where the quest may fall; `weekdays` are the S12 days (0 = Sunday). */
export function availableDays(
  quest: Quest,
  startDate: LocalDate,
  weekdays: readonly number[],
): readonly DayOffset[] {
  if (quest.id === WAKE_QUEST) return WEEK_OFFSETS.filter((offset) => offset !== 0);
  const startWeekday = weekdayOf(startDate);
  const onWeekdays = (days: readonly number[]) =>
    WEEK_OFFSETS.filter((offset) => days.includes((startWeekday + offset) % DAYS_PER_WEEK));
  const byRule = quest.scheduleRule === "weekdays_only" ? onWeekdays(WORKING_WEEKDAYS) : WEEK_OFFSETS;
  if (!followsAvailableWeekdays(quest)) return byRule;
  const chosen = onWeekdays(weekdays);
  const both = byRule.filter((offset) => chosen.includes(offset));
  // Someone who can only practice on the weekend still gets the work-days quest, on the days they have.
  return both.length > 0 ? both : chosen;
}

/** Most days week 1 may ask: a practice quest leaves one S12 day free for the ramp to add. */
export function startDayLimit(
  quest: Quest,
  available: readonly DayOffset[],
  weekdays: readonly number[],
): number {
  if (!followsAvailableWeekdays(quest)) return available.length;
  const byWeekdays = Math.max(MIN_WEEKLY_FREQUENCY, weekdays.length - AVAILABLE_DAYS_START_MARGIN);
  return Math.min(available.length, byWeekdays);
}

/**
 * Picks `frequency` days evenly spaced over the available ones. `shift` moves the pattern, so quests with
 * the same frequency do not all land on the same days.
 */
export function spreadDays(available: readonly DayOffset[], frequency: number, shift: number): DayOffset[] {
  const length = available.length;
  if (length === 0) return [];
  const days = new Set<DayOffset>();
  for (let occurrence = 0; occurrence < Math.min(frequency, length); occurrence++) {
    const day = available[(shift + Math.floor((occurrence * length) / frequency)) % length];
    if (day !== undefined) days.add(day);
  }
  return [...days].sort((a, b) => a - b);
}

/** The seven days of week 1 from `startDate`, with the quest's days marked. */
export function weekOneDays(startDate: LocalDate, days: readonly DayOffset[]): WeekOneDay[] {
  return WEEK_OFFSETS.map((offset) => ({
    date: addDays(startDate, offset),
    scheduled: days.includes(offset),
  }));
}
