import type { LocalDate, PendingReview, ProgramInfo, WeekPlan } from "../types";
import { dayAccess } from "./access";
import { type ProgramState, programQuestOf, validateProgramState } from "./day";
import { validateLocalDate } from "./validate";
import { lastWeekNumber, programWeekOf, weekInForce, weekLastDay, weekStartDate } from "./weeks";

export interface PendingReviewInput extends ProgramState {
  today: LocalDate;
  /** Highest week with a saved review; null before the first one. */
  lastReviewedWeek: number | null;
}

/** Latest week whose last day is before today; 0 before the end of week 1. */
export function lastFinishedWeek(program: ProgramInfo, today: LocalDate): number {
  if (today > program.endDate) return lastWeekNumber(program);
  return Math.max(0, programWeekOf(program.startDate, today) - 1);
}

/** The plan in force during a week, numbered and dated as that week. */
export function reviewedWeekPlan(state: ProgramState, weekNumber: number): WeekPlan | null {
  const inForce = weekInForce(state.weeks, weekNumber);
  if (!inForce) return null;
  return {
    weekNumber,
    startDate: weekStartDate(state.program.startDate, weekNumber),
    items: inForce.items,
  };
}

/**
 * Only the latest finished week is reviewed: reviewing an older one would rewrite the plan of days that
 * already happened. A saved review or a saved plan for a later week closes it.
 */
export function pendingReview(input: PendingReviewInput): PendingReview | null {
  validateProgramState(input);
  validateLocalDate(input.today);
  const weekNumber = lastFinishedWeek(input.program, input.today);
  if (weekNumber < 1) return null;
  if (input.lastReviewedWeek !== null && input.lastReviewedWeek >= weekNumber) return null;
  if (input.weeks.some((week) => week.weekNumber > weekNumber)) return null;
  const week = reviewedWeekPlan(input, weekNumber);
  if (!week) return null;
  const hasActive = week.items.some((item) => programQuestOf(input.quests, item.questId).status === "active");
  if (!hasActive) return null;
  const lastDay = weekLastDay(input.program, weekNumber);
  return {
    weekNumber,
    week,
    lastDay,
    canDefer: dayAccess(input.program, input.today, lastDay) === "yesterday",
  };
}
