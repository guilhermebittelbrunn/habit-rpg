import { addDays } from "../calendar";
import { RESCUE_AFTER_MISSES } from "../constants";
import type { CompletionRecord, LocalDate, ProgramInfo, ProgramQuest, QuestId, WeekPlan } from "../types";
import { isDoneOn, type ProgramState, validateProgramState } from "./day";
import { validateLocalDate } from "./validate";
import { itemDates, lastWeekNumber, programWeekOf, weekInForce } from "./weeks";

/** Scheduled dates of a quest from Day 1 up to `until`, inclusive, in ascending order. */
export function questOccurrences(
  program: ProgramInfo,
  weeks: readonly WeekPlan[],
  questId: QuestId,
  until: LocalDate,
): LocalDate[] {
  if (until < program.startDate) return [];
  const lastWeek = Math.min(programWeekOf(program.startDate, until), lastWeekNumber(program));
  const dates: LocalDate[] = [];
  for (let weekNumber = 1; weekNumber <= lastWeek; weekNumber++) {
    const item = weekInForce(weeks, weekNumber)?.items.find((candidate) => candidate.questId === questId);
    if (item) dates.push(...itemDates(program, weekNumber, item).filter((date) => date <= until));
  }
  return dates;
}

export interface RescueInput extends ProgramState {
  completions: readonly CompletionRecord[];
  today: LocalDate;
}

/** Active quests whose last two scheduled days before today went undone. Today is not a miss yet. */
export function rescueQuests(input: RescueInput): QuestId[] {
  validateProgramState(input);
  validateLocalDate(input.today);
  const yesterday = addDays(input.today, -1);

  return input.quests
    .filter((quest) => quest.status === "active")
    .filter((quest) => {
      const recent = questOccurrences(input.program, input.weeks, quest.questId, yesterday)
        .filter((date) => date >= quest.startDate)
        .slice(-RESCUE_AFTER_MISSES);
      return (
        recent.length === RESCUE_AFTER_MISSES &&
        recent.every((date) => !isDoneOn(input.completions, quest.questId, date))
      );
    })
    .map((quest) => quest.questId);
}

/**
 * True on the occurrence where the quest enters rescue: the two occurrences before it went undone and the one
 * before those was done or does not exist, so a run of misses gets one alert. An occurrence without a completion
 * counts as a miss, which projects the alert onto future days while the app stays closed.
 */
export function rescueStartsOn(
  state: ProgramState,
  completions: readonly CompletionRecord[],
  quest: ProgramQuest,
  date: LocalDate,
): boolean {
  const before = questOccurrences(state.program, state.weeks, quest.questId, addDays(date, -1)).filter(
    (occurrence) => occurrence >= quest.startDate,
  );
  const misses = before.slice(-RESCUE_AFTER_MISSES);
  if (misses.length < RESCUE_AFTER_MISSES) return false;
  if (misses.some((occurrence) => isDoneOn(completions, quest.questId, occurrence))) return false;
  const earlier = before[before.length - RESCUE_AFTER_MISSES - 1];
  return earlier === undefined || isDoneOn(completions, quest.questId, earlier);
}
