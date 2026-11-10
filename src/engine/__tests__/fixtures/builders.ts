import { AREA_WEIGHTS_BY_RANK } from "@/engine/constants";
import type { PlannerInput } from "@/engine/planner";
import type { Area } from "@/engine/questionnaire";
import type {
  Answers,
  HealthBaselineInput,
  Profile,
  QuestionnaireSignals,
  WeightedArea,
} from "@/engine/types";

/** Complete, valid answers with a single area (Career) and neutral choices everywhere else. */
export function answersBuilder(overrides: Answers = {}): Answers {
  return {
    A1: "neutral",
    A2: ["career"],
    F1: "concentration",
    V1: ["none"],
    S1: "good",
    S2: "no",
    S4: "healthy",
    S5: "very",
    S6: "need_structure",
    S7: 7,
    S8: "gradual",
    S9: "min_30",
    S10: "morning",
    S11: ["wake_up", "breakfast"],
    ...overrides,
  };
}

export function weightedAreas(...areas: Area[]): WeightedArea[] {
  return areas.map((area, rank) => ({ area, weight: AREA_WEIGHTS_BY_RANK[rank] ?? 0 }));
}

/** Signals that trigger no pillar rule: every pillar stays at its starting value. */
export function signalsBuilder(overrides: Partial<QuestionnaireSignals> = {}): QuestionnaireSignals {
  return {
    lifeState: "neutral",
    areas: [],
    healthGoal: null,
    fitnessLevel: null,
    obstacle: null,
    restrictions: [],
    equipment: [],
    mindIssue: null,
    coping: null,
    vices: [],
    relapseTrigger: null,
    crisisPhase: null,
    crisisNeed: null,
    workFocus: null,
    socialFocus: null,
    purposeFocus: null,
    sleepQuality: "good",
    sleepHelp: "no",
    wakeTarget: null,
    diet: "healthy",
    rhythm: "very",
    discipline: "need_structure",
    confidence: 7,
    challenge: "gradual",
    dailyMinutes: 30,
    preferredTime: "morning",
    anchors: ["wake_up"],
    ...overrides,
  };
}

export function baselineBuilder(overrides: Partial<HealthBaselineInput> = {}): HealthBaselineInput {
  return { avgDailySteps: 8000, workoutsPerWeek: 2, avgSleepHours: 7.5, ...overrides };
}

/** Every pillar at its starting value, focus on Drive, a reset type with no dose adjustment. */
export function profileBuilder(overrides: Partial<Profile> = {}): Profile {
  return {
    pillars: { body: 60, mind: 60, rest: 60, fuel: 60, drive: 60, connection: 60, purpose: 60 },
    focus: "drive",
    resetType: "challenger",
    day1Attributes: { CON: 50, FOC: 50, DIS: 50, STR: 50, WIS: 50 },
    ...overrides,
  };
}

/** Planner input with no health data, starting on Monday 2026-11-09. */
export function plannerInputBuilder(overrides: Partial<PlannerInput> = {}): PlannerInput {
  return {
    signals: signalsBuilder(),
    profile: profileBuilder(),
    baseline: null,
    medianWakeTime: null,
    startDate: "2026-11-09",
    ...overrides,
  };
}
