import type {
  Anchor,
  Area,
  Coping,
  DailyMinutesOption,
  Diet,
  DisciplineLevel,
  HealthGoal,
  LifeState,
  MindIssue,
  Modality,
  Obstacle,
  PreferredTime,
  PurposeFocus,
  RecentActivity,
  Restriction,
  Rhythm,
  SleepQuality,
  TrainingDays,
  Vice,
  WakeTarget,
  Weekday,
  WorkFocus,
} from "./questionnaire/options";
import {
  type AmountUnit,
  type Attribute,
  type ClockMinutes,
  type CompanionStage,
  type DoseLevel,
  type Energy,
  type HealthDataSource,
  PILLARS,
  type Pillar,
  type ProgramPhase,
  type QuestId,
  type QuestStatus,
  type ReminderKind,
  type ResetType,
  type SessionGoal,
  type ShadowStage,
  type StoryChapter,
  type StreakContract,
} from "./types";

export const MAX_AREAS = 3;
/** B1, C1, F1 and H1: answers per area question, in order of importance. */
export const MAX_AREA_FOCUS_ANSWERS = 2;
export const AREA_WEIGHTS_BY_RANK = [3, 2, 1] as const;
export const CONFIDENCE_MIN = 1;
export const CONFIDENCE_MAX = 10;
/** B8 typing bounds: they catch typos, they are not a health rule. Provisional. */
export const HEIGHT_CM_MIN = 100;
export const HEIGHT_CM_MAX = 250;
export const WEIGHT_KG_MIN = 30;
export const WEIGHT_KG_MAX = 300;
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
export const BODY_DELTA_BY_TRAINING_DAYS: Readonly<Partial<Record<TrainingDays, number>>> = {
  days_0: -15,
  days_1: -10,
  days_4_plus: 10,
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
/** Days a week each B2 band counts. "2 or 3" counts as 2 so the plan starts small. */
export const TRAINING_DAYS_PER_WEEK: Readonly<Record<TrainingDays, number>> = {
  days_0: 0,
  days_1: 1,
  days_2_3: 2,
  days_4_plus: 4,
};
/** Body workouts with a variable frequency: their first week starts from the days the person already trains. */
export const TRAINING_QUESTS: readonly QuestId[] = [
  "push_ups",
  "sit_ups",
  "strength_training",
  "walk_run",
  "cycling",
  "stretching",
  "treadmill",
];
/** Days a week assumed for a habit the person did not report: none, so the dose rule alone sets week 1. */
export const DEFAULT_CURRENT_DAYS = 0;
export const PROGRAM_DAYS = 66;
/** Day 1 is picked from today up to this many days ahead, never in the past. */
export const START_DATE_MAX_DAYS_AHEAD = 14;
export const DECIMAL_GOAL_UNITS: readonly AmountUnit[] = ["liters", "km"];
export const GOAL_DECIMAL_FACTOR = 10;
export const GOAL_ROUNDING_TOLERANCE = 1e-9;

export const BASE_QUESTS: readonly QuestId[] = ["water", "social_media"];
/** B2 answer that opens the movement slot: a person who does not exercise always gets one movement quest. */
export const MOVEMENT_SLOT_TRAINING_DAYS: TrainingDays = "days_0";
export const MOVEMENT_QUEST: QuestId = "post_meal_walk";
export const LOW_IMPACT_MOVEMENT_QUEST: QuestId = "stretching";
/** Limitations that swap the movement slot for the low-impact quest. */
export const LOW_IMPACT_RESTRICTIONS: readonly Restriction[] = ["knee", "hip"];

export const TREADMILL_QUEST: QuestId = "treadmill";
/** B7 answers that make the treadmill eligible and put it in the movement slot. */
export const TREADMILL_MODALITIES: readonly Modality[] = ["treadmill", "walk_street"];
/** Starting session by B8 activity. Provisional numbers, without a source. */
export const TREADMILL_START_BY_ACTIVITY: Readonly<Record<RecentActivity, SessionGoal>> = {
  still: { minutes: 15, speedKmh: 4.5 },
  light_walks: { minutes: 20, speedKmh: 5 },
  some_training: { minutes: 20, speedKmh: 6 },
  regular_training: { minutes: 25, speedKmh: 7.5 },
};
/** Without a B8 activity, the B2 band stands for it, by position. Provisional. */
export const RECENT_ACTIVITY_BY_TRAINING_DAYS: Readonly<Record<TrainingDays, RecentActivity>> = {
  days_0: "still",
  days_1: "light_walks",
  days_2_3: "some_training",
  days_4_plus: "regular_training",
};
/** With neither B8 nor B2, the treadmill starts at the lowest level. */
export const DEFAULT_RECENT_ACTIVITY: RecentActivity = "still";
// A high weight for the height starts the treadmill walking, whatever the activity. 25 is the WHO overweight
// cut-off: the cautious choice, provisional until the rule has a source.
export const TREADMILL_HIGH_BMI = 25;
export const TREADMILL_HIGH_BMI_ACTIVITY: RecentActivity = "still";
export const TREADMILL_MINUTES_STEP = 5;
export const TREADMILL_TARGET_MINUTES = 30;
export const TREADMILL_SPEED_STEP_KMH = 0.3;
export const TREADMILL_SPEED_GAIN_KMH = 2;
// Typing sanity ranges for a logged session, not training advice. Provisional, without a source.
export const SESSION_LOG_MINUTES_MIN = 1;
export const SESSION_LOG_MINUTES_MAX = 300;
export const SESSION_LOG_SPEED_KMH_MIN = 1;
export const SESSION_LOG_SPEED_KMH_MAX = 25;
export const SESSION_LOG_SPEED_DECIMALS = 1;
export const SESSION_LOG_DISTANCE_KM_MIN = 0.1;
export const SESSION_LOG_DISTANCE_KM_MAX = 50;
export const SESSION_LOG_DISTANCE_DECIMALS = 2;
// Screens show the goal distance to 0.1 km, so typing the number on screen must count. Provisional.
export const SESSION_GOAL_DISTANCE_FACTOR = GOAL_DECIMAL_FACTOR;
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
// A habit the person picked for themselves sticks better than one assigned to them, so the area answers name the
// quest that wins the focus and area steps. Each list holds candidates in order; the first eligible one is used.
export const PREFERRED_QUESTS_BY_HEALTH_GOAL: Readonly<Record<HealthGoal, readonly QuestId[]>> = {
  lose_weight: ["post_meal_walk"],
  gain_strength: ["strength_training", "push_ups"],
  conditioning: ["walk_run"],
  energy_sleep: ["stretching"],
  appearance: ["push_ups"],
};
export const PREFERRED_QUESTS_BY_MIND_ISSUE: Readonly<Record<MindIssue, readonly QuestId[]>> = {
  anxiety: ["breathing"],
  stress: ["meditate"],
  sadness: ["journal"],
  loneliness: ["journal"],
  anger: ["breathing"],
};
export const PREFERRED_QUESTS_BY_WORK_FOCUS: Readonly<Record<WorkFocus, readonly QuestId[]>> = {
  concentration: ["focus_block"],
  organization: ["plan_day"],
  read_more: ["reading"],
  learn_new: ["study"],
};
export const PREFERRED_QUESTS_BY_PURPOSE_FOCUS: Readonly<Record<PurposeFocus, readonly QuestId[]>> = {
  faith: ["gratitude"],
  helping_others: ["kindness"],
  building: ["values_review"],
  family: ["gratitude"],
  still_discovering: ["values_review"],
};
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
/** Added once to a quest of a kind of exercise marked in B7. Provisional. */
export const SCORE_WEIGHT_MODALITY = 0.2;
/** Quests each B7 answer favors. Provisional: swimming has no quest yet. */
export const QUESTS_BY_MODALITY: Readonly<Record<Modality, readonly QuestId[]>> = {
  walk_street: ["walk_run", "post_meal_walk", "steps"],
  run: ["walk_run"],
  treadmill: ["treadmill"],
  bike: ["cycling"],
  weights: ["strength_training"],
  bodyweight: ["push_ups", "sit_ups"],
  swimming: [],
  stretch_yoga: ["stretching"],
};
export const PILLAR_SCALE = 100;

export const MINUTES_PER_HOUR = 60;
export const CENTIMETERS_PER_METER = 100;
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
/** Calendar weekday of each S12 option, as `weekdayOf` counts it (0 = Sunday). */
export const WEEKDAY_NUMBER: Readonly<Record<Weekday, number>> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};
// Week 1 leaves one of the chosen days free, so the weekly ramp has a day to add.
export const AVAILABLE_DAYS_START_MARGIN = 1;
export const FLEXIBLE_RHYTHMS: readonly Rhythm[] = ["shifts", "chaotic"];
export const PLAN_ALTERNATIVES = 2;
export const MIN_PLAN_QUESTS = 1;
export const DEFAULT_OBSTACLE_CUE: Obstacle = "no_time";

export const HEALTH_BASELINE_DAYS = 30;
// Before the native build the app reads no health data; a simulated reading never counts as a measurement.
export const MEASURED_HEALTH_SOURCES: readonly HealthDataSource[] = ["appleHealth"];
export const SLEEP_MEDIAN_DAYS = 14;

export const MINIMAL_VERSION_WEEKS = 3;
export const RAMP_START_QUEST_WEEK = 4;
// Repeating the action is what builds the habit, so an approved week adds a day from the first review while the
// goal waits for RAMP_START_QUEST_WEEK.
export const DAYS_RAMP_START_QUEST_WEEK = 1;
export const RAMP_TARGET_WEEK_BY_DOSE: Readonly<Record<DoseLevel, number>> = { 1: 10, 2: 9, 3: 8, 4: 6 };
export const BASE_QUEST_RAMP_DOSE: DoseLevel = 2;
export const RAMP_STEP_MINUTES = 15;
export const SLEEP_RAMP_MIN_HOURS = 7;

export const FOUNDATION_LAST_DAY = 21;
export const BUILDING_LAST_DAY = 44;
export const MAX_NEW_QUESTS = 2;
export const SUGGESTIONS_PER_REVIEW = 1;

export const ADVANCE_MIN_RATE = 0.8;
export const HOLD_MIN_RATE = 0.5;
export const SUGGEST_MIN_RATE = 0.95;
export const SUGGEST_WEEKS = 2;
export const ASK_MAX_RATE = 0.25;
export const ASK_WEEKS = 2;
export const GRADUATION_MIN_AUTOMATICITY = 8;
export const GRADUATION_WEEKS = 2;
export const SWAP_MAX_LIKING = 2;
export const SWAP_WEEKS = 2;
export const AUTOMATICITY_MIN = 1;
export const AUTOMATICITY_MAX = 10;
export const LIKING_MIN = 1;
export const LIKING_MAX = 5;

export const RESCUE_AFTER_MISSES = 2;

export const DAILY_REMINDER_WEEKS = 3;
// iOS keeps at most 64 pending local notifications per app and drops the rest.
export const MAX_SCHEDULED_REMINDERS = 64;
export const REMINDER_PRIORITY: readonly ReminderKind[] = ["rescue", "daily"];
export const ANCHOR_TIME_STEP_MINUTES = 15;
export const ANCHOR_DEFAULT_TIMES: Readonly<Record<Anchor, ClockMinutes>> = {
  wake_up: 420,
  breakfast: 450,
  arrive_work: 540,
  lunch: 750,
  arrive_home: 1110,
  dinner: 1200,
  brush_teeth_night: 1320,
  bedtime: 1350,
};

export const QUEST_XP = 25;
export const START_BONUS_XP = 10;
export const START_BONUS_COMPLETIONS = 21;
export const MINIMAL_COMPLETION_XP_DIVISOR = 2;
export const FULL_DAY_XP = 25;
export const WEEK_BONUS_XP = 100;
export const GRADUATION_XP = 200;
export const STREAK_MILESTONE_XP: Readonly<Record<StreakContract, number>> = {
  7: 50,
  14: 100,
  30: 200,
  50: 300,
};
export const LEVEL_XP_FACTOR = 40;
export const LEVEL_MIN = 1;
/** First level of each look of the character: tiers 1 to 4. */
export const LEVEL_TIER_START_LEVELS = [1, 5, 9, 13] as const;
export const ATTRIBUTE_POINTS_PER_COMPLETION = 1;

export const DAY_STREAK_MIN_RATE = 0.8;
export const STREAK_FORGIVE_AFTER = 3;

/** First streak of each vice shadow stage: strong from 0, weakened from 7, almost beaten from 21. */
export const SHADOW_STAGE_STARTS: Readonly<Record<ShadowStage, number>> = { strong: 0, weak: 7, fading: 21 };
/** Stages a vice shadow goes back when the quest's streak resets. */
export const SHADOW_STAGES_BACK_ON_RESET = 1;

/**
 * The fox grows with the program phase. Staying adult after Day 66 until the next cycle is provisional until the
 * rule has a source.
 */
export const COMPANION_STAGE_BY_PHASE: Readonly<Record<ProgramPhase, CompanionStage>> = {
  foundation: "kit",
  building: "young",
  consolidation: "adult",
  after: "adult",
};

/** One chapter per week of the 66-day program; the cycle end shows the last one. */
export const LAST_STORY_CHAPTER: StoryChapter = 10;

/** Share of the plan the 66-day commitment asks for; provisional until the rule has a source. */
export const COMMITMENT_MIN_RATE = 0.7;

export const DIFFICULT_DAY_ENERGY: Energy = "low";

export const EDITABLE_PAST_DAYS = 1;

/** Statuses a review gives to a quest the person takes out of the plan; such a quest takes no more changes. */
export const REVIEW_CLOSED_STATUSES: readonly QuestStatus[] = ["paused", "removed"];

/** Size of one tap for quests that accept partial amounts, in the goal's unit. Only water has one. */
export const AMOUNT_STEP_BY_QUEST: Readonly<Partial<Record<QuestId, number>>> = { water: 0.25 };

export const BACKUP_REMINDER_DAYS = 7;

/** Days in the strip of the quest screen, ending on the day it shows. */
export const RECENT_QUEST_DAYS = 7;
/** First column of the month grid in the quest history: Sunday, as `weekdayOf` counts it. */
export const MONTH_FIRST_WEEKDAY = 0;

/** Days in the consistency chart of the Insight, ending today. */
export const CONSISTENCY_DAYS = 14;
