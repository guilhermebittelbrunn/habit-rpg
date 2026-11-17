import { parseClock } from "../calendar";
import {
  BASE_QUESTS,
  CENTIMETERS_PER_METER,
  DAYS_PER_WEEK,
  DECIMAL_GOAL_UNITS,
  DEFAULT_RECENT_ACTIVITY,
  DOSE_FREQUENCY_DELTA,
  DOSE_START_FRACTION,
  FOCUS_BLOCK_MINUTES,
  GOAL_DECIMAL_FACTOR,
  GOAL_ROUNDING_TOLERANCE,
  MIN_WEEKLY_FREQUENCY,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  RECENT_ACTIVITY_BY_TRAINING_DAYS,
  TREADMILL_HIGH_BMI,
  TREADMILL_HIGH_BMI_ACTIVITY,
  TREADMILL_SPEED_GAIN_KMH,
  TREADMILL_START_BY_ACTIVITY,
  TREADMILL_TARGET_MINUTES,
  UNTIMED_QUEST_MINUTES,
  WAKE_WINDOW_BY_TARGET,
} from "../constants";
import { EngineError } from "../errors";
import { measuredBaseline, measuredWakeTime } from "../health";
import type {
  AmountUnit,
  ClockMinutes,
  DoseLevel,
  PlanGoal,
  Quest,
  QuestionnaireSignals,
  SessionGoal,
} from "../types";
import type { PlannerInput } from "./context";
import { suggestedCurrentDays } from "./training";

/** Rounds toward the start of the range, so the rounded goal is never harder than the exact one. */
export function roundTowardStart(value: number, start: number, target: number, unit: AmountUnit): number {
  const factor = DECIMAL_GOAL_UNITS.includes(unit) ? GOAL_DECIMAL_FACTOR : 1;
  const scaled = value * factor;
  // The tolerance absorbs float noise such as 1 + 4 × 0.35 = 2.3999…
  const rounded =
    target >= start
      ? Math.floor(scaled + GOAL_ROUNDING_TOLERANCE)
      : Math.ceil(scaled - GOAL_ROUNDING_TOLERANCE);
  return rounded / factor;
}

/** Speeds are kept to one decimal, so 4.5 + 3 × 0.3 is 5.4 and not 5.3999… */
export function roundToTenth(value: number): number {
  return Math.round(value * GOAL_DECIMAL_FACTOR) / GOAL_DECIMAL_FACTOR;
}

function bodyMassIndex(heightCm: number | null, weightKg: number | null): number | null {
  if (heightCm === null || weightKg === null) return null;
  const meters = heightCm / CENTIMETERS_PER_METER;
  return weightKg / (meters * meters);
}

/** The B8 activity, or the B2 band without it; a high weight for the height starts at the lowest level. */
export function treadmillStart(signals: QuestionnaireSignals): SessionGoal {
  const answered =
    signals.recentActivity ??
    (signals.trainingDays === null
      ? DEFAULT_RECENT_ACTIVITY
      : RECENT_ACTIVITY_BY_TRAINING_DAYS[signals.trainingDays]);
  const bmi = bodyMassIndex(signals.heightCm, signals.weightKg);
  const activity = bmi !== null && bmi >= TREADMILL_HIGH_BMI ? TREADMILL_HIGH_BMI_ACTIVITY : answered;
  return TREADMILL_START_BY_ACTIVITY[activity];
}

/** Exact distance of a session in km; screens round it. */
export function sessionDistanceKm(session: SessionGoal): number {
  return (session.minutes * session.speedKmh) / MINUTES_PER_HOUR;
}

function withDoseFraction(start: number, target: number, dose: DoseLevel, unit: AmountUnit): number {
  return roundTowardStart(start + (target - start) * DOSE_START_FRACTION[dose], start, target, unit);
}

function minusHours(clock: ClockMinutes, hours: number): ClockMinutes {
  return (((clock - hours * MINUTES_PER_HOUR) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

// The wake target is the late edge of the S3 window: the target is never earlier than needed.
// Without sleep data there is no current time to ramp from, so the quest starts at the target.
export function wakeWindow(input: PlannerInput): { start: ClockMinutes; target: ClockMinutes } {
  if (input.signals.wakeTarget === null) throw new EngineError("INVALID_PLAN_INPUT", { field: "selection" });
  const window = WAKE_WINDOW_BY_TARGET[input.signals.wakeTarget];
  const median = measuredWakeTime(input);
  const current = median === null ? null : parseClock(median);
  if (current === null) {
    const fallback = window.latest ?? window.earliest;
    return { start: fallback, target: fallback };
  }
  const target = window.latest !== null && current > window.latest ? window.latest : current;
  return { start: current, target };
}

function isBaseQuest(quest: Quest): boolean {
  return BASE_QUESTS.includes(quest.id);
}

export function planGoal(quest: Quest, dose: DoseLevel, input: PlannerInput): PlanGoal {
  const goal = quest.goal;
  switch (goal.kind) {
    case "yes_no":
      return { kind: "yes_no" };
    case "wake_time":
      return { kind: "wake_time", ...wakeWindow(input) };
    case "bedtime": {
      const wake = wakeWindow(input);
      return {
        kind: "bedtime",
        start: minusHours(wake.start, goal.hoursBeforeWake),
        target: minusHours(wake.target, goal.hoursBeforeWake),
      };
    }
    case "steps_from_baseline": {
      const baselineSteps = measuredBaseline(input.baseline, input.healthSource)?.avgDailySteps;
      if (baselineSteps === null || baselineSteps === undefined) {
        throw new EngineError("INVALID_PLAN_INPUT", { field: "selection" });
      }
      const start = Math.min(baselineSteps + goal.startOffset, goal.target);
      return {
        kind: "steps",
        start: withDoseFraction(start, goal.target, dose, "count"),
        target: goal.target,
      };
    }
    case "session": {
      // The starting session comes from the activity level alone: there is no catalog range for the dose to move.
      const start = treadmillStart(input.signals);
      return {
        kind: "session",
        start,
        target: {
          minutes: TREADMILL_TARGET_MINUTES,
          speedKmh: roundToTenth(start.speedKmh + TREADMILL_SPEED_GAIN_KMH),
        },
      };
    }
    case "amount": {
      // Lines → pages has no conversion, and a range with start = target has nothing to scale.
      const keepsCatalogStart =
        isBaseQuest(quest) || goal.targetUnit !== undefined || goal.start === goal.target;
      const start = keepsCatalogStart
        ? goal.start
        : withDoseFraction(goal.start, goal.target, dose, goal.unit);
      return { ...goal, start };
    }
  }
}

/**
 * Week-1 times: the catalog start moved by the dose, raised to the days the person already does the quest, within
 * `dayLimit`. `answeredDays` is the person's answer; without it, workouts use `trainingDays` and the rest the
 * default.
 */
export function weekFrequency(
  quest: Quest,
  dose: DoseLevel,
  dayLimit: number,
  trainingDays: number,
  answeredDays: number | null = null,
): number {
  if (isBaseQuest(quest)) return DAYS_PER_WEEK;
  if (quest.substitute) return quest.frequency.start;
  const byDose = quest.frequency.start + DOSE_FREQUENCY_DELTA[dose];
  const adjusted = Math.max(byDose, answeredDays ?? suggestedCurrentDays(quest, trainingDays));
  const ceiling = Math.min(quest.frequency.target, dayLimit);
  return Math.max(MIN_WEEKLY_FREQUENCY, Math.min(ceiling, adjusted));
}

/** A goal that goes down in its own unit, such as screen time: the day asks for at most the value. */
export function isUsageLimit(goal: PlanGoal): boolean {
  return goal.kind === "amount" && goal.targetUnit === undefined && goal.target < goal.start;
}

/** Minutes the quest takes out of the S9 daily budget. */
export function questMinutes(goal: PlanGoal): number {
  if (goal.kind === "wake_time" || goal.kind === "bedtime" || isUsageLimit(goal)) return 0;
  if (goal.kind === "session") return goal.start.minutes;
  if (goal.kind === "amount" && goal.unit === "minutes") return goal.start;
  if (goal.kind === "amount" && goal.unit === "focus_blocks") return goal.start * FOCUS_BLOCK_MINUTES;
  return UNTIMED_QUEST_MINUTES;
}

/** Week-1 value of a goal: the start of its range, in minutes for a session; null for yes/no quests. */
export function initialGoalValue(goal: PlanGoal): number | null {
  if (goal.kind === "yes_no") return null;
  return goal.kind === "session" ? goal.start.minutes : goal.start;
}
