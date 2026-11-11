import { addDays, weekdayOf } from "../calendar";
import { DAYS_PER_WEEK, WAKE_QUEST, WORKING_WEEKDAYS } from "../constants";
import type { DayOffset, LocalDate, Quest, WeekOneDay } from "../types";

const WEEK_OFFSETS: readonly DayOffset[] = Array.from({ length: DAYS_PER_WEEK }, (_, offset) => offset);

/** Offsets of the first week where the quest may fall. */
export function availableDays(quest: Quest, startDate: LocalDate): readonly DayOffset[] {
  if (quest.id === WAKE_QUEST) return WEEK_OFFSETS.filter((offset) => offset !== 0);
  if (quest.scheduleRule === "weekdays_only") {
    const startWeekday = weekdayOf(startDate);
    return WEEK_OFFSETS.filter((offset) =>
      WORKING_WEEKDAYS.includes((startWeekday + offset) % DAYS_PER_WEEK),
    );
  }
  return WEEK_OFFSETS;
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
