import type {
  Area,
  Coping,
  DailyMinutesOption,
  Diet,
  DisciplineLevel,
  FitnessLevel,
  LifeState,
  SleepQuality,
} from "./questionnaire/options";
import { type Attribute, PILLARS, type Pillar } from "./types";

export const MAX_AREAS = 3;
export const AREA_WEIGHTS_BY_RANK = [3, 2, 1] as const;
export const CONFIDENCE_MIN = 1;
export const CONFIDENCE_MAX = 10;
export const DAILY_MINUTES_BY_OPTION: Readonly<Record<DailyMinutesOption, number>> = {
  min_15: 15,
  min_30: 30,
  min_45: 45,
  min_60_plus: 60,
};

export const PILLAR_START = 60;
export const PILLAR_MIN = 10;
export const PILLAR_MAX = 90;
export const AREA_RANK_PENALTIES = [-15, -10, -5] as const;
export const PILLAR_BY_AREA: Readonly<Record<Area, Pillar>> = {
  health: "body",
  mental: "mind",
  crisis: "mind",
  purpose: "purpose",
  discipline: "drive",
  career: "drive",
  study: "drive",
  relationships: "connection",
};
export const MIND_DELTA_BY_LIFE_STATE: Readonly<Partial<Record<LifeState, number>>> = {
  sad: -10,
  rock_bottom: -20,
};
export const BODY_DELTA_BY_FITNESS_LEVEL: Readonly<Partial<Record<FitnessLevel, number>>> = {
  beginner: -15,
  inconsistent: -10,
  active: 10,
};
export const REST_DELTA_BY_SLEEP_QUALITY: Readonly<Partial<Record<SleepQuality, number>>> = {
  poor: -15,
  irregular: -20,
};
export const FUEL_DELTA_BY_DIET: Readonly<Partial<Record<Diet, number>>> = {
  inconsistent: -5,
  convenience: -15,
  not_thinking: -20,
};
export const DRIVE_DELTA_BY_DISCIPLINE: Readonly<Partial<Record<DisciplineLevel, number>>> = {
  stuck_on_basics: -15,
  disciplined: 10,
};
export const DRIVE_PENALTY_PER_VICE = -5;
export const DRIVE_VICE_PENALTY_FLOOR = -15;
export const MIND_PENALTY_FOR_COPING = -10;
export const PENALIZED_COPING: readonly Coping[] = ["phone", "substances"];
export const STEPS_LOW = 5000;
export const STEPS_LOW_DELTA = -10;
export const STEPS_VERY_LOW = 3000;
export const STEPS_VERY_LOW_DELTA = -15;
export const WORKOUTS_LOW = 1;
export const WORKOUTS_LOW_DELTA = -10;
export const WORKOUTS_HIGH = 3;
export const WORKOUTS_HIGH_DELTA = 10;
export const SLEEP_HOURS_LOW = 6.5;
export const SLEEP_HOURS_LOW_DELTA = -15;
export const PILLAR_TIEBREAK_ORDER: readonly Pillar[] = PILLARS;

export const STRIVER_MAX_CONFIDENCE = 5;

export const ATTRIBUTE_BASE = 50;
export const ATTRIBUTE_PILLAR_DIVISOR = 4;
export const ATTRIBUTE_SOURCE_PILLARS: Readonly<Record<Attribute, readonly Pillar[]>> = {
  STR: ["body"],
  FOC: ["drive"],
  DIS: ["drive", "rest"],
  WIS: ["mind", "purpose"],
  CON: ["mind", "connection"],
};
