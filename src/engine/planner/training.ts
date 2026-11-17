import { DAYS_PER_WEEK, DEFAULT_CURRENT_DAYS, TRAINING_DAYS_PER_WEEK, TRAINING_QUESTS } from "../constants";
import { measuredBaseline } from "../health";
import type { Quest } from "../types";
import type { PlannerInput } from "./context";

/** Days a week the person already trains: Apple Health when it measured workouts, else B2, else 0. */
export function currentTrainingDays(input: PlannerInput): number {
  const measured = measuredBaseline(input.baseline, input.healthSource)?.workoutsPerWeek ?? null;
  if (measured !== null) return Math.min(DAYS_PER_WEEK, Math.max(0, Math.floor(measured)));
  const answered = input.signals.trainingDays;
  return answered === null ? 0 : TRAINING_DAYS_PER_WEEK[answered];
}

/** Quests whose week-1 frequency can start from the days the person already does them. */
export function asksCurrentDays(quest: Quest): boolean {
  // Abstinence quests start at the catalog frequency whatever the person does today.
  return !quest.substitute && quest.frequency.start < quest.frequency.target;
}

/** What the plan assumes before the person answers: the days already trained for workouts, else none. */
export function suggestedCurrentDays(quest: Quest, trainingDays: number): number {
  return TRAINING_QUESTS.includes(quest.id) ? trainingDays : DEFAULT_CURRENT_DAYS;
}
