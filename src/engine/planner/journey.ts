import { addDays } from "../calendar";
import { START_DATE_MAX_DAYS_AHEAD } from "../constants";
import type {
  AttributeScores,
  JourneySummary,
  LocalDate,
  Plan,
  PlannedQuest,
  ProgramInfo,
  ProgramQuest,
  QuestSelection,
  WeekItem,
  WeekPlan,
} from "../types";
import { projectDay66Attributes } from "../xp/attributes";
import { composePlan } from "./compose";
import type { PlannerInput } from "./context";
import { initialGoalValue } from "./goals";

const FIRST_WEEK = 1;

/** Days the person can pick as Day 1: today first, then one a day up to the last one allowed. */
export function startDateOptions(today: LocalDate): LocalDate[] {
  return Array.from({ length: START_DATE_MAX_DAYS_AHEAD + 1 }, (_, offset) => addDays(today, offset));
}

/** A start that fell into the past (the day turned with the screen open) moves to today; one too far, to the last day. */
export function clampStartDate(today: LocalDate, chosen: LocalDate): LocalDate {
  if (chosen < today) return today;
  const last = addDays(today, START_DATE_MAX_DAYS_AHEAD);
  return chosen > last ? last : chosen;
}

/** What one planned quest asks for in week 1, before any review. */
export function plannedWeekItem(quest: PlannedQuest): WeekItem {
  return {
    questId: quest.questId,
    goal: initialGoalValue(quest.goal),
    frequency: quest.frequency,
    days: quest.days,
    flexible: quest.flexible,
    rampSteps: 0,
  };
}

function programFromPlan(plan: Plan): { program: ProgramInfo; quests: ProgramQuest[]; week: WeekPlan } {
  return {
    program: {
      startDate: plan.startDate,
      endDate: plan.endDate,
      doseLevel: plan.doseLevel,
      streakContract: null,
    },
    quests: plan.quests.map((quest) => ({
      questId: quest.questId,
      anchor: quest.anchor,
      goal: quest.goal,
      substitute: quest.substitute,
      startDate: plan.startDate,
      status: "active",
      statusSince: null,
      origin: "plan",
    })),
    week: { weekNumber: FIRST_WEEK, startDate: plan.startDate, items: plan.quests.map(plannedWeekItem) },
  };
}

export interface JourneySummaryInput {
  /** `startDate` is the chosen Day 1. */
  planner: PlannerInput;
  selection: readonly QuestSelection[];
  day1: AttributeScores;
}

/** The plan as it would be saved with the chosen Day 1, and where the attributes go by Day 66 doing all of it. */
export function journeySummary({ planner, selection, day1 }: JourneySummaryInput): JourneySummary {
  const plan = composePlan(planner, selection);
  const { program, quests, week } = programFromPlan(plan);
  return {
    plan,
    startDate: plan.startDate,
    endDate: plan.endDate,
    day1,
    projection: projectDay66Attributes({
      program,
      day1,
      completions: [],
      week,
      quests,
      fromDate: plan.startDate,
    }),
  };
}
