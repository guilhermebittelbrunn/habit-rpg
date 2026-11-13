import { addDays, isLocalDate } from "../calendar";
import { DAILY_REMINDER_WEEKS, MAX_SCHEDULED_REMINDERS, REMINDER_PRIORITY } from "../constants";
import {
  isDoneOn,
  isMinimalPhase,
  type ProgramState,
  scheduledOn,
  validateProgramState,
} from "../progression/day";
import { isSleepGoal } from "../progression/ramp";
import { rescueStartsOn } from "../progression/rescue";
import { questWeekNumber } from "../progression/weeks";
import type {
  AnchorTimes,
  ClockMinutes,
  CompletionRecord,
  LocalDate,
  QuestId,
  ReminderItem,
  SkipRecord,
} from "../types";
import { invalidReminder, isClockMinutes, validateAnchorTimes } from "./anchorTimes";

export interface ReminderScheduleInput extends ProgramState {
  completions: readonly CompletionRecord[];
  /** Skips of today; older skips are misses anyway. */
  skips: readonly SkipRecord[];
  today: LocalDate;
  nowMinutes: ClockMinutes;
  anchorTimes: AnchorTimes;
}

function validateScheduleInput(input: ReminderScheduleInput): void {
  validateProgramState(input);
  if (!isLocalDate(input.today)) throw invalidReminder("today");
  if (!isClockMinutes(input.nowMinutes)) throw invalidReminder("nowMinutes");
  validateAnchorTimes(input.anchorTimes);
}

function compareDates(a: LocalDate, b: LocalDate): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function compareByTime(order: ReadonlyMap<QuestId, number>) {
  return (a: ReminderItem, b: ReminderItem): number =>
    compareDates(a.date, b.date) ||
    a.minutes - b.minutes ||
    REMINDER_PRIORITY.indexOf(a.kind) - REMINDER_PRIORITY.indexOf(b.kind) ||
    (order.get(a.questId) ?? 0) - (order.get(b.questId) ?? 0);
}

/** Keeps the first kinds of `REMINDER_PRIORITY` first, each one from the earliest; the result is in time order. */
function keepWithinLimit(
  candidates: readonly ReminderItem[],
  order: ReadonlyMap<QuestId, number>,
): ReminderItem[] {
  const byTime = compareByTime(order);
  const kept = REMINDER_PRIORITY.flatMap((kind) =>
    candidates.filter((candidate) => candidate.kind === kind).sort(byTime),
  ).slice(0, MAX_SCHEDULED_REMINDERS);
  return kept.sort(byTime);
}

/**
 * Local notifications from today to Day 66: a daily reminder on each scheduled day of the quest's first weeks,
 * and a rescue alert on the day a run of misses starts. Today keeps only what is still ahead and not yet done
 * or skipped.
 */
export function reminderSchedule(input: ReminderScheduleInput): ReminderItem[] {
  validateScheduleInput(input);
  const order = new Map(input.quests.map((quest, index) => [quest.questId, index]));
  const skippedToday = new Set(
    input.skips.filter((skip) => skip.date === input.today).map((skip) => skip.questId),
  );

  const candidates: ReminderItem[] = [];
  const first =
    compareDates(input.today, input.program.startDate) > 0 ? input.today : input.program.startDate;
  for (let date = first; date <= input.program.endDate; date = addDays(date, 1)) {
    for (const scheduled of scheduledOn(input, date)) {
      const { quest, item, weekNumber } = scheduled;
      if (quest.status !== "active") continue;
      const minutes = input.anchorTimes[quest.anchor];
      if (date === input.today) {
        if (minutes <= input.nowMinutes) continue;
        if (isDoneOn(input.completions, quest.questId, date) || skippedToday.has(quest.questId)) continue;
      }
      const rescue = rescueStartsOn(input, input.completions, quest, date);
      const daily = questWeekNumber(input.program, quest, weekNumber) <= DAILY_REMINDER_WEEKS;
      if (!rescue && !daily) continue;
      candidates.push({
        kind: rescue ? "rescue" : "daily",
        questId: quest.questId,
        anchor: quest.anchor,
        date,
        minutes,
        clock: isSleepGoal(quest.goal) ? item.goal : null,
        minimal: isMinimalPhase(input, scheduled),
      });
    }
  }
  return keepWithinLimit(candidates, order);
}
