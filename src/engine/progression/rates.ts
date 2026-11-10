import type { CompletionRecord, ProgramInfo, QuestReview, WeekItem, WeekPlan } from "../types";
import { itemDates, weekDates } from "./weeks";

export interface QuestWeekRate {
  done: number;
  scheduled: number;
  /** null when nothing was scheduled. */
  rate: number | null;
}

/**
 * Fixed quests count only completions on their own days. Flexible quests count any day of the week, up to
 * the number of scheduled days.
 */
export function questWeekRate(
  program: ProgramInfo,
  week: WeekPlan,
  item: WeekItem,
  completions: readonly CompletionRecord[],
): QuestWeekRate {
  const scheduledDates = itemDates(program, week.weekNumber, item);
  const scheduled = scheduledDates.length;
  if (scheduled === 0) return { done: 0, scheduled: 0, rate: null };

  const doneDates = new Set(
    completions
      .filter((completion) => completion.questId === item.questId)
      .map((completion) => completion.date),
  );
  const done = item.flexible
    ? Math.min(scheduled, weekDates(program, week.weekNumber).filter((date) => doneDates.has(date)).length)
    : scheduledDates.filter((date) => doneDates.has(date)).length;
  return { done, scheduled, rate: done / scheduled };
}

export function weekRate(reviews: readonly QuestReview[]): { done: number; scheduled: number } {
  return reviews.reduce(
    (total, review) => ({ done: total.done + review.done, scheduled: total.scheduled + review.scheduled }),
    { done: 0, scheduled: 0 },
  );
}
