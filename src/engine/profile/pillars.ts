import {
  AREA_RANK_PENALTIES,
  BODY_DELTA_BY_TRAINING_DAYS,
  DRIVE_DELTA_BY_DISCIPLINE,
  DRIVE_PENALTY_PER_VICE,
  DRIVE_VICE_PENALTY_FLOOR,
  FUEL_DELTA_BY_DIET,
  MIND_DELTA_BY_LIFE_STATE,
  MIND_PENALTY_FOR_COPING,
  PENALIZED_COPING,
  PILLAR_BY_AREA,
  PILLAR_MAX,
  PILLAR_MIN,
  PILLAR_START,
  REST_DELTA_BY_SLEEP_QUALITY,
  SLEEP_HOURS_LOW,
  SLEEP_HOURS_LOW_DELTA,
  STEPS_LOW,
  STEPS_LOW_DELTA,
  STEPS_VERY_LOW,
  STEPS_VERY_LOW_DELTA,
  WORKOUTS_HIGH,
  WORKOUTS_HIGH_DELTA,
  WORKOUTS_LOW,
  WORKOUTS_LOW_DELTA,
} from "../constants";
import {
  type HealthBaselineInput,
  PILLARS,
  type Pillar,
  type PillarScores,
  type QuestionnaireSignals,
} from "../types";

export function clampPillar(value: number): number {
  return Math.min(PILLAR_MAX, Math.max(PILLAR_MIN, value));
}

function stepsDelta(avgDailySteps: number | null): number {
  if (avgDailySteps === null) return 0;
  if (avgDailySteps < STEPS_VERY_LOW) return STEPS_VERY_LOW_DELTA;
  if (avgDailySteps < STEPS_LOW) return STEPS_LOW_DELTA;
  return 0;
}

function workoutsDelta(workoutsPerWeek: number | null): number {
  if (workoutsPerWeek === null) return 0;
  if (workoutsPerWeek < WORKOUTS_LOW) return WORKOUTS_LOW_DELTA;
  if (workoutsPerWeek >= WORKOUTS_HIGH) return WORKOUTS_HIGH_DELTA;
  return 0;
}

function sleepDelta(avgSleepHours: number | null): number {
  if (avgSleepHours === null) return 0;
  return avgSleepHours < SLEEP_HOURS_LOW ? SLEEP_HOURS_LOW_DELTA : 0;
}

/**
 * Every pillar starts at PILLAR_START, adds every matching rule and is clamped only at the end.
 * Health rules add to the answer rules on the same pillar; a missing health value skips its rule.
 */
export function computePillars(
  signals: QuestionnaireSignals,
  baseline: HealthBaselineInput | null,
): PillarScores {
  const deltas: Record<Pillar, number> = {
    body: 0,
    mind: 0,
    rest: 0,
    fuel: 0,
    drive: 0,
    connection: 0,
    purpose: 0,
  };

  signals.areas.forEach(({ area }, rank) => {
    deltas[PILLAR_BY_AREA[area]] += AREA_RANK_PENALTIES[rank] ?? 0;
  });
  deltas.mind += MIND_DELTA_BY_LIFE_STATE[signals.lifeState] ?? 0;
  if (signals.trainingDays) deltas.body += BODY_DELTA_BY_TRAINING_DAYS[signals.trainingDays] ?? 0;
  deltas.rest += REST_DELTA_BY_SLEEP_QUALITY[signals.sleepQuality] ?? 0;
  deltas.fuel += FUEL_DELTA_BY_DIET[signals.diet] ?? 0;
  deltas.drive += DRIVE_DELTA_BY_DISCIPLINE[signals.discipline] ?? 0;
  deltas.drive += Math.max(DRIVE_VICE_PENALTY_FLOOR, signals.vices.length * DRIVE_PENALTY_PER_VICE);
  if (signals.coping.some((coping) => PENALIZED_COPING.includes(coping))) {
    deltas.mind += MIND_PENALTY_FOR_COPING;
  }
  deltas.body += stepsDelta(baseline?.avgDailySteps ?? null);
  deltas.body += workoutsDelta(baseline?.workoutsPerWeek ?? null);
  deltas.rest += sleepDelta(baseline?.avgSleepHours ?? null);

  const scores = {} as Record<Pillar, number>;
  for (const pillar of PILLARS) scores[pillar] = clampPillar(PILLAR_START + deltas[pillar]);
  return scores;
}
