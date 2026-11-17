import {
  BASE_QUEST_RAMP_DOSE,
  BASE_QUESTS,
  DAYS_PER_WEEK,
  GOAL_ROUNDING_TOLERANCE,
  MIN_WEEKLY_FREQUENCY,
  MINUTES_PER_DAY,
  RAMP_STEP_MINUTES,
  RAMP_TARGET_WEEK_BY_DOSE,
  TREADMILL_MINUTES_STEP,
  TREADMILL_SPEED_STEP_KMH,
} from "../constants";
import { roundToTenth, roundTowardStart } from "../planner/goals";
import type {
  AmountUnit,
  DayOffset,
  DoseLevel,
  PlanGoal,
  Quest,
  QuestId,
  SessionGoal,
  SessionPlanGoal,
} from "../types";

export function rampTargetWeek(questId: QuestId, dose: DoseLevel): number {
  return RAMP_TARGET_WEEK_BY_DOSE[BASE_QUESTS.includes(questId) ? BASE_QUEST_RAMP_DOSE : dose];
}

export function isSleepGoal(goal: PlanGoal): boolean {
  return goal.kind === "wake_time" || goal.kind === "bedtime";
}

/** Base quests run every day and sleep times have one frequency only: neither gains nor loses days. */
export function hasFixedFrequency(quest: Quest): boolean {
  return BASE_QUESTS.includes(quest.id) || quest.goal.kind === "wake_time" || quest.goal.kind === "bedtime";
}

function modulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

function ramped(
  start: number,
  target: number,
  steps: number,
  questId: QuestId,
  dose: DoseLevel,
  unit: AmountUnit,
): number {
  const fraction = Math.min(1, steps / (rampTargetWeek(questId, dose) - 1));
  return roundTowardStart(start + (target - start) * fraction, start, target, unit);
}

function minuteSteps(goal: SessionPlanGoal): number {
  return Math.max(0, Math.ceil((goal.target.minutes - goal.start.minutes) / TREADMILL_MINUTES_STEP));
}

function speedSteps(goal: SessionPlanGoal): number {
  const gain = goal.target.speedKmh - goal.start.speedKmh;
  // Float noise such as 0.9 / 0.3 = 3.0000000000000013 would add a step that moves nothing; the tolerance drops it.
  return Math.max(0, Math.ceil(gain / TREADMILL_SPEED_STEP_KMH - GOAL_ROUNDING_TOLERANCE));
}

/** Time goes up first, one step per approved week; the speed only moves once the time reached its target. */
export function sessionAt(goal: SessionPlanGoal, steps: number): SessionGoal {
  const timeSteps = minuteSteps(goal);
  const minutes = Math.min(
    goal.target.minutes,
    goal.start.minutes + Math.min(steps, timeSteps) * TREADMILL_MINUTES_STEP,
  );
  const speed = goal.start.speedKmh + Math.max(0, steps - timeSteps) * TREADMILL_SPEED_STEP_KMH;
  return { minutes, speedKmh: roundToTenth(Math.min(goal.target.speedKmh, speed)) };
}

/**
 * The session a week or a day asks for: the minimal version is its minutes at the starting speed. Null for goals
 * that are not sessions.
 */
export function weekSession(
  goal: PlanGoal,
  rampSteps: number,
  minimal: boolean,
  minimalMinutes: number | null,
): SessionGoal | null {
  if (goal.kind !== "session") return null;
  if (minimal && minimalMinutes !== null) return { minutes: minimalMinutes, speedKmh: goal.start.speedKmh };
  return sessionAt(goal, rampSteps);
}

export function sameSession(a: SessionGoal | null, b: SessionGoal | null): boolean {
  return a?.minutes === b?.minutes && a?.speedKmh === b?.speedKmh;
}

/** The week's goal after `steps` approved steps of the ramp. */
export function goalAt(quest: Quest, goal: PlanGoal, steps: number, dose: DoseLevel): number | null {
  switch (goal.kind) {
    case "yes_no":
      return null;
    case "wake_time":
    case "bedtime": {
      // Bedtime crosses midnight, so the distance to the target is measured going backwards on the clock.
      const distance = modulo(goal.start - goal.target, MINUTES_PER_DAY);
      return modulo(goal.start - Math.min(steps * RAMP_STEP_MINUTES, distance), MINUTES_PER_DAY);
    }
    case "steps":
      return ramped(goal.start, goal.target, steps, quest.id, dose, "count");
    case "session":
      return sessionAt(goal, steps).minutes;
    case "amount":
      // Lines → pages has no conversion, and a range with start = target has nowhere to go.
      if (goal.targetUnit !== undefined || goal.start === goal.target) return goal.start;
      return ramped(goal.start, goal.target, steps, quest.id, dose, goal.unit);
  }
}

/**
 * Approved steps after which the goal stops moving. Counting past it would make a later step back leave the
 * goal at the target.
 */
export function rampLength(quest: Quest, goal: PlanGoal, dose: DoseLevel): number {
  switch (goal.kind) {
    case "yes_no":
      return 0;
    case "wake_time":
    case "bedtime":
      return Math.ceil(modulo(goal.start - goal.target, MINUTES_PER_DAY) / RAMP_STEP_MINUTES);
    case "steps":
      return goal.start === goal.target ? 0 : rampTargetWeek(quest.id, dose) - 1;
    case "session":
      return minuteSteps(goal) + speedSteps(goal);
    case "amount":
      if (goal.targetUnit !== undefined || goal.start === goal.target) return 0;
      return rampTargetWeek(quest.id, dose) - 1;
  }
}

export function nextFrequency(quest: Quest, current: number, available: number, delta: 1 | -1): number {
  if (hasFixedFrequency(quest)) return current;
  const ceiling = Math.max(MIN_WEEKLY_FREQUENCY, Math.min(quest.frequency.target, available));
  return Math.min(ceiling, Math.max(MIN_WEEKLY_FREQUENCY, current + delta));
}

function circularDistance(a: DayOffset, b: DayOffset): number {
  const gap = Math.abs(a - b);
  return Math.min(gap, DAYS_PER_WEEK - gap);
}

function smallestGap(days: readonly DayOffset[]): number {
  let smallest = DAYS_PER_WEEK;
  days.forEach((day, index) => {
    for (const other of days.slice(index + 1)) smallest = Math.min(smallest, circularDistance(day, other));
  });
  return smallest;
}

function ascending(days: readonly DayOffset[]): DayOffset[] {
  return [...days].sort((a, b) => a - b);
}

/** Distances from a day to the taken ones, nearest first. */
function distancesTo(day: DayOffset, taken: readonly DayOffset[]): number[] {
  return taken.map((other) => circularDistance(day, other)).sort((a, b) => a - b);
}

function isFartherThan(candidate: readonly number[], best: readonly number[]): boolean {
  for (let index = 0; index < candidate.length; index++) {
    const difference = (candidate[index] ?? 0) - (best[index] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}

/**
 * The free day farthest from the closest taken day; a tie goes to the one farther from the next closest,
 * then to the earlier day. The old days stay.
 */
export function addWeekDay(days: readonly DayOffset[], available: readonly DayOffset[]): DayOffset[] {
  let best: { day: DayOffset; distances: number[] } | null = null;
  for (const day of ascending(available)) {
    if (days.includes(day)) continue;
    const distances = distancesTo(day, days);
    if (best === null || isFartherThan(distances, best.distances)) best = { day, distances };
  }
  return best === null ? ascending(days) : ascending([...days, best.day]);
}

/** Drops the day whose removal leaves the rest most spread out; on a tie, the later one. */
export function removeWeekDay(days: readonly DayOffset[]): DayOffset[] {
  if (days.length <= MIN_WEEKLY_FREQUENCY) return ascending(days);
  let victim: DayOffset | null = null;
  let bestGap = -1;
  for (const day of ascending(days)) {
    const gap = smallestGap(days.filter((other) => other !== day));
    if (gap >= bestGap) {
      victim = day;
      bestGap = gap;
    }
  }
  return ascending(days.filter((day) => day !== victim));
}
