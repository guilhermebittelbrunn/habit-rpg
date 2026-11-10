import { addDays } from "../calendar";
import { DAY_STREAK_MIN_RATE, STREAK_FORGIVE_AFTER } from "../constants";
import { isDoneOn, type ProgramState, scheduledOn, validateProgramState } from "../progression/day";
import { questOccurrences } from "../progression/rescue";
import { validateLocalDate, validateProgram } from "../progression/validate";
import type { CompletionRecord, LocalDate, ProgramInfo, QuestId, WeekPlan } from "../types";

export interface OverallStreakInput extends ProgramState {
  completions: readonly CompletionRecord[];
  today: LocalDate;
}

/**
 * Days in a row with at least 80% of the day's quests done. Days with nothing scheduled neither count nor
 * break it, and today only breaks it once it is over.
 */
export function overallStreak(input: OverallStreakInput): number {
  validateProgramState(input);
  validateLocalDate(input.today);
  let streak = 0;
  let first = input.today;
  if (first > input.program.endDate) first = input.program.endDate;
  for (let date = first; date >= input.program.startDate; date = addDays(date, -1)) {
    const scheduled = scheduledOn(input, date);
    if (scheduled.length === 0) continue;
    const done = scheduled.filter(({ item }) => isDoneOn(input.completions, item.questId, date)).length;
    if (done / scheduled.length >= DAY_STREAK_MIN_RATE) streak += 1;
    else if (date !== input.today) break;
  }
  return streak;
}

export interface QuestStreakInput {
  program: ProgramInfo;
  weeks: readonly WeekPlan[];
  questId: QuestId;
  completions: readonly CompletionRecord[];
  today: LocalDate;
}

/**
 * Scheduled occurrences done in a row. One miss right after three or more in a row is forgiven: the streak
 * stays where it was, without growing. A second miss before three new ones resets it.
 */
export function questStreak(input: QuestStreakInput): number {
  validateProgram(input.program);
  validateLocalDate(input.today);
  let streak = 0;
  let runSinceMiss = 0;
  for (const date of questOccurrences(input.program, input.weeks, input.questId, input.today)) {
    if (isDoneOn(input.completions, input.questId, date)) {
      streak += 1;
      runSinceMiss += 1;
      continue;
    }
    if (date === input.today) continue;
    if (runSinceMiss < STREAK_FORGIVE_AFTER) streak = 0;
    runSinceMiss = 0;
  }
  return streak;
}
