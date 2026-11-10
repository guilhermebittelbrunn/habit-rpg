import type {
  Anchor,
  Area,
  Coping,
  DailyMinutesOption,
  Diet,
  DisciplineLevel,
  FitnessLevel,
  LifeState,
  PreferredTime,
  Rhythm,
  SleepQuality,
  Vice,
  WakeTarget,
} from "./questionnaire/options";
import {
  type AmountUnit,
  type Attribute,
  type ClockMinutes,
  type DoseLevel,
  PILLARS,
  type Pillar,
  type QuestId,
  type ResetType,
} from "./types";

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

export const DOSE_LEVEL_MIN = 1;
export const DOSE_LEVEL_MAX = 4;
export const RESET_TYPE_DOSE_ADJUSTMENT: Readonly<Record<ResetType, number>> = {
  rebuilder: -1,
  starter: -1,
  fighter: 0,
  striver: 0,
  disciplined: 1,
  optimizer: 1,
  seeker: 0,
  challenger: 0,
};
export const QUEST_LIMIT_BY_DOSE: Readonly<Record<DoseLevel, number>> = { 1: 4, 2: 5, 3: 6, 4: 7 };
export const DOSE_START_FRACTION: Readonly<Record<DoseLevel, number>> = { 1: 0, 2: 0, 3: 0.2, 4: 0.35 };
export const DOSE_FREQUENCY_DELTA: Readonly<Record<DoseLevel, number>> = { 1: -1, 2: 0, 3: 1, 4: 2 };
export const MIN_WEEKLY_FREQUENCY = 1;
export const DAYS_PER_WEEK = 7;
export const PROGRAM_DAYS = 66;
export const DECIMAL_GOAL_UNITS: readonly AmountUnit[] = ["liters", "km"];
export const GOAL_DECIMAL_FACTOR = 10;
export const GOAL_ROUNDING_TOLERANCE = 1e-9;

export const BASE_QUESTS: readonly QuestId[] = ["water", "social_media"];
export const WAKE_QUEST: QuestId = "wake_on_time";
export const BEDTIME_QUEST: QuestId = "in_bed_on_time";
export const ENVIRONMENT_QUEST: QuestId = "environment";
export const STEPS_QUEST: QuestId = "steps";
export const STEP_RESTRICTED_QUESTS: readonly QuestId[] = [
  "wake_on_time",
  "in_bed_on_time",
  "environment",
  "no_porn",
  "no_alcohol",
  "no_smoking",
  "gaming_limit",
];
export const FOCUS_QUEST_COUNT = 2;
export const QUESTS_PER_AREA = 1;
export const VICE_QUEST_LIMIT = 2;
export const QUEST_BY_VICE: Readonly<Record<Vice, QuestId>> = {
  social_media: "social_media",
  porn: "no_porn",
  smoking: "no_smoking",
  gaming: "gaming_limit",
  junk_food: "balanced_meal",
  alcohol: "no_alcohol",
  procrastination: "focus_block",
};

export const SCORE_WEIGHT_MATCH = 0.5;
export const SCORE_WEIGHT_PILLAR_GAP = 0.3;
export const SCORE_WEIGHT_NEW_ATTRIBUTE = 0.2;
export const PILLAR_SCALE = 100;

export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 1440;
export const WAKE_WINDOW_BY_TARGET: Readonly<
  Record<WakeTarget, { earliest: ClockMinutes; latest: ClockMinutes | null }>
> = {
  between_5_6: { earliest: 300, latest: 360 },
  between_6_7: { earliest: 360, latest: 420 },
  between_7_8: { earliest: 420, latest: 480 },
  after_8: { earliest: 480, latest: null },
};

export const FOCUS_BLOCK_MINUTES = 25;
export const UNTIMED_QUEST_MINUTES = 5;

export const MAX_QUESTS_PER_ANCHOR = 2;
export const PREFERRED_TIME_ANCHOR: Readonly<Record<PreferredTime, Anchor>> = {
  morning: "wake_up",
  afternoon: "lunch",
  evening: "dinner",
  any: "wake_up",
};

export const WORKING_WEEKDAYS: readonly number[] = [1, 2, 3, 4, 5];
export const FLEXIBLE_RHYTHMS: readonly Rhythm[] = ["shifts", "chaotic"];
export const PLAN_ALTERNATIVES = 2;
