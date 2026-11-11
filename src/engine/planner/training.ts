import { DAYS_PER_WEEK, TRAINING_DAYS_PER_WEEK } from "../constants";
import type { PlannerInput } from "./context";

/** Days a week the person already trains: Apple Health when it measured workouts, else B2, else 0. */
export function currentTrainingDays(input: PlannerInput): number {
  const measured = input.healthSource === "appleHealth" ? (input.baseline?.workoutsPerWeek ?? null) : null;
  if (measured !== null) return Math.min(DAYS_PER_WEEK, Math.max(0, Math.floor(measured)));
  const answered = input.signals.trainingDays;
  return answered === null ? 0 : TRAINING_DAYS_PER_WEEK[answered];
}
