import { addDays, daysBetween } from "../calendar";
import { DAYS_PER_WEEK, PROGRAM_DAYS } from "../constants";
import type { DayOffset, LocalDate, NextCycle, PlanGoal, ProgramQuest, WeekItem } from "../types";
import { type ProgramState, validateProgramState } from "./day";
import { sessionAt } from "./ramp";
import { invalidProgress, validateLocalDate } from "./validate";
import { lastWeekNumber, weekInForce } from "./weeks";

const FIRST_WEEK = 1;

export interface ContinuingItem {
  quest: ProgramQuest;
  /** The quest in the last week in force. */
  item: WeekItem;
}

/**
 * Quests still active at the end, in plan order, with what the last week in force asked of them. Paused and
 * removed quests left the plan by choice, so they do not carry on.
 */
export function continuingQuests(state: ProgramState): ContinuingItem[] {
  const lastWeek = weekInForce(state.weeks, lastWeekNumber(state.program));
  return state.quests.flatMap((quest) => {
    if (quest.status !== "active") return [];
    const item = lastWeek?.items.find((candidate) => candidate.questId === quest.questId);
    return item ? [{ quest, item }] : [];
  });
}

/** The goal range of the next cycle starts at the goal reached in `item`, the last week in force; the target stays. */
export function carriedGoal(goal: PlanGoal, item: WeekItem): PlanGoal {
  if (goal.kind === "session") return { ...goal, start: sessionAt(goal, item.rampSteps) };
  const reached = item.goal;
  if (reached === null || goal.kind === "yes_no") return goal;
  // Lines → pages has no conversion, so that range never moves.
  if (goal.kind === "amount" && goal.targetUnit !== undefined) return goal;
  return { ...goal, start: reached };
}

/** Offsets of the same weekdays in a program whose start falls `shift` days later in the week. */
export function shiftWeekDays(days: readonly DayOffset[], shift: number): DayOffset[] {
  return days
    .map((day) => (((day - shift) % DAYS_PER_WEEK) + DAYS_PER_WEEK) % DAYS_PER_WEEK)
    .sort((a, b) => a - b);
}

export interface NextCycleInput extends ProgramState {
  /** Day 1 of the next cycle, after Day 66 of `program`. */
  startDate: LocalDate;
}

/**
 * The cycle after Day 66: the quests still in formation go on from the goal they reached, on the same weekdays,
 * and keep the weeks they already have, so they are not new quests again. Week 1 repeats the last week in force.
 */
export function nextCycle(input: NextCycleInput): NextCycle {
  validateProgramState(input);
  validateLocalDate(input.startDate);
  if (input.startDate <= input.program.endDate) throw invalidProgress("date");
  const { startDate } = input;
  const shift = daysBetween(input.program.startDate, startDate) % DAYS_PER_WEEK;
  const carried = continuingQuests(input);
  return {
    program: {
      startDate,
      endDate: addDays(startDate, PROGRAM_DAYS - 1),
      doseLevel: input.program.doseLevel,
      streakContract: null,
    },
    quests: carried.map(({ quest, item }) => ({
      questId: quest.questId,
      anchor: quest.anchor,
      goal: carriedGoal(quest.goal, item),
      substitute: quest.substitute,
      startDate: quest.startDate,
      status: "active",
      statusSince: null,
      origin: "plan",
    })),
    week: {
      weekNumber: FIRST_WEEK,
      startDate,
      items: carried.map(({ item }) => ({
        questId: item.questId,
        goal: item.goal,
        frequency: item.frequency,
        days: shiftWeekDays(item.days, shift),
        flexible: item.flexible,
        rampSteps: 0,
      })),
    },
  };
}
