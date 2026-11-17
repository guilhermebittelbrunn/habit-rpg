import { DIFFICULT_DAY_ENERGY, MINIMAL_VERSION_WEEKS } from "../constants";
import type {
  CompletionRecord,
  DayQuest,
  Energy,
  LocalDate,
  ProgramInfo,
  ProgramQuest,
  QuestId,
  WeekItem,
  WeekPlan,
} from "../types";
import { isSleepGoal, weekSession } from "./ramp";
import { catalogQuest, invalidProgress, validateLocalDate, validateProgram } from "./validate";
import {
  dayOffsetOf,
  isInProgram,
  isQuestLiveOn,
  programWeekOf,
  questWeekNumber,
  weekInForce,
} from "./weeks";

export interface ProgramState {
  program: ProgramInfo;
  weeks: readonly WeekPlan[];
  quests: readonly ProgramQuest[];
}

export interface DayInput extends ProgramState {
  date: LocalDate;
  energy: Energy | null;
}

export interface ScheduledQuest {
  item: WeekItem;
  quest: ProgramQuest;
  weekNumber: number;
}

export function validateProgramState({ program, weeks, quests }: ProgramState): void {
  validateProgram(program);
  for (const week of weeks) validateLocalDate(week.startDate);
  for (const quest of quests) {
    validateLocalDate(quest.startDate);
    if (quest.statusSince !== null) validateLocalDate(quest.statusSince);
    catalogQuest(quest.questId);
  }
}

export function programQuestOf(quests: readonly ProgramQuest[], questId: QuestId): ProgramQuest {
  const quest = quests.find((candidate) => candidate.questId === questId);
  if (!quest) throw invalidProgress("quest");
  return quest;
}

/** Quests scheduled on a date: the week's items on that weekday whose quest was live that day. */
export function scheduledOn(state: ProgramState, date: LocalDate): ScheduledQuest[] {
  if (!isInProgram(state.program, date)) return [];
  const weekNumber = programWeekOf(state.program.startDate, date);
  const week = weekInForce(state.weeks, weekNumber);
  if (!week) return [];
  const offset = dayOffsetOf(state.program, date);
  return week.items
    .filter((item) => item.days.includes(offset))
    .map((item) => ({ item, quest: programQuestOf(state.quests, item.questId), weekNumber }))
    .filter(({ quest }) => isQuestLiveOn(quest, date));
}

export function isDoneOn(
  completions: readonly CompletionRecord[],
  questId: QuestId,
  date: LocalDate,
): boolean {
  return completions.some((completion) => completion.questId === questId && completion.date === date);
}

export function isDifficultDay(energy: Energy | null): boolean {
  return energy === DIFFICULT_DAY_ENERGY;
}

export function isMinimalPhase(state: ProgramState, scheduled: ScheduledQuest): boolean {
  const quest = catalogQuest(scheduled.item.questId);
  return (
    quest.minimalVersion !== null &&
    !isSleepGoal(scheduled.quest.goal) &&
    questWeekNumber(state.program, scheduled.quest, scheduled.weekNumber) <= MINIMAL_VERSION_WEEKS
  );
}

export function questsForDay(input: DayInput): DayQuest[] {
  validateProgramState(input);
  validateLocalDate(input.date);
  const difficult = isDifficultDay(input.energy);

  return scheduledOn(input, input.date).map((scheduled) => {
    const { item, quest } = scheduled;
    const minimalVersion = catalogQuest(item.questId).minimalVersion;
    const minimalPhase = isMinimalPhase(input, scheduled);
    const asksMinimal = (minimalPhase || difficult) && minimalVersion !== null;
    return {
      questId: item.questId,
      anchor: quest.anchor,
      dayGoal: asksMinimal ? minimalVersion : item.goal,
      weekGoal: item.goal,
      frequency: item.frequency,
      minimalPhase,
      questWeek: questWeekNumber(input.program, quest, scheduled.weekNumber),
      flexible: item.flexible,
      difficultMinimal: difficult && minimalVersion !== null && !minimalPhase,
      session: weekSession(quest.goal, item.rampSteps, asksMinimal, minimalVersion),
    };
  });
}
