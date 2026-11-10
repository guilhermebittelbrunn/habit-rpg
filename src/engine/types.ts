import type {
  Anchor,
  Area,
  ChallengeLevel,
  Coping,
  CrisisNeed,
  CrisisPhase,
  DailyMinutesOption,
  Diet,
  DisciplineLevel,
  Equipment,
  FitnessLevel,
  HealthGoal,
  LifeState,
  MindIssue,
  NoneOption,
  Obstacle,
  PreferredTime,
  PurposeFocus,
  RelapseTrigger,
  Restriction,
  Rhythm,
  SleepHelp,
  SleepQuality,
  SocialFocus,
  Vice,
  WakeTarget,
  WorkFocus,
} from "./questionnaire/options";

export const PILLARS = ["body", "mind", "rest", "fuel", "drive", "connection", "purpose"] as const;
export type Pillar = (typeof PILLARS)[number];

export const ATTRIBUTES = ["CON", "FOC", "DIS", "STR", "WIS"] as const;
export type Attribute = (typeof ATTRIBUTES)[number];

export const RESET_TYPES = [
  "rebuilder",
  "starter",
  "fighter",
  "striver",
  "disciplined",
  "optimizer",
  "seeker",
  "challenger",
] as const;
export type ResetType = (typeof RESET_TYPES)[number];

export type PillarScores = Readonly<Record<Pillar, number>>;
export type AttributeScores = Readonly<Record<Attribute, number>>;

export interface Answers {
  A1?: LifeState;
  A2?: readonly Area[];
  B1?: HealthGoal;
  B2?: FitnessLevel;
  B3?: Obstacle;
  B4?: readonly (Restriction | NoneOption)[];
  B5?: readonly (Equipment | NoneOption)[];
  C1?: MindIssue;
  C2?: Coping;
  D1?: Vice;
  D2?: RelapseTrigger;
  V1?: readonly (Vice | NoneOption)[];
  E1?: CrisisPhase;
  E2?: CrisisNeed;
  F1?: WorkFocus;
  G1?: SocialFocus;
  H1?: PurposeFocus;
  S1?: SleepQuality;
  S2?: SleepHelp;
  S3?: WakeTarget;
  S4?: Diet;
  S5?: Rhythm;
  S6?: DisciplineLevel;
  S7?: number;
  S8?: ChallengeLevel;
  S9?: DailyMinutesOption;
  S10?: PreferredTime;
  S11?: readonly Anchor[];
}
export type QuestionId = keyof Answers;

export interface WeightedArea {
  area: Area;
  weight: number;
}

export interface QuestionnaireSignals {
  lifeState: LifeState;
  areas: readonly WeightedArea[];
  healthGoal: HealthGoal | null;
  fitnessLevel: FitnessLevel | null;
  obstacle: Obstacle | null;
  restrictions: readonly Restriction[];
  equipment: readonly Equipment[];
  mindIssue: MindIssue | null;
  coping: Coping | null;
  vices: readonly Vice[];
  relapseTrigger: RelapseTrigger | null;
  crisisPhase: CrisisPhase | null;
  crisisNeed: CrisisNeed | null;
  workFocus: WorkFocus | null;
  socialFocus: SocialFocus | null;
  purposeFocus: PurposeFocus | null;
  sleepQuality: SleepQuality;
  sleepHelp: SleepHelp;
  wakeTarget: WakeTarget | null;
  diet: Diet;
  rhythm: Rhythm;
  discipline: DisciplineLevel;
  confidence: number;
  challenge: ChallengeLevel;
  dailyMinutes: number;
  preferredTime: PreferredTime;
  anchors: readonly Anchor[];
}

/** Health data the profile reads. Each field is null when the device has no data for it. */
export interface HealthBaselineInput {
  avgDailySteps: number | null;
  workoutsPerWeek: number | null;
  avgSleepHours: number | null;
}

export interface Profile {
  pillars: PillarScores;
  focus: Pillar;
  resetType: ResetType;
  day1Attributes: AttributeScores;
}

export type AmountUnit =
  | "liters"
  | "minutes"
  | "count"
  | "km"
  | "meals"
  | "pages"
  | "lines"
  | "focus_blocks"
  | "items"
  | "conversations"
  | "gestures";

export type QuestGoal =
  | { kind: "amount"; unit: AmountUnit; start: number; target: number; targetUnit?: AmountUnit }
  | { kind: "steps_from_baseline"; startOffset: number; target: number }
  | { kind: "wake_time" }
  | { kind: "bedtime"; hoursBeforeWake: number }
  | { kind: "yes_no" };

export interface HealthLink {
  metric: "water" | "sleep" | "steps" | "distance" | "workout" | "mindfulness";
  workoutType?: "strength" | "cycling";
}

export interface QuestFilters {
  excludeIf: readonly Restriction[];
  requiresEquipment: readonly Equipment[];
}

export type QuestId =
  | "water"
  | "social_media"
  | "wake_on_time"
  | "in_bed_on_time"
  | "phone_out_of_bedroom"
  | "morning_sunlight"
  | "steps"
  | "push_ups"
  | "sit_ups"
  | "strength_training"
  | "walk_run"
  | "cycling"
  | "stretching"
  | "balanced_meal"
  | "meditate"
  | "journal"
  | "breathing"
  | "gratitude"
  | "reading"
  | "focus_block"
  | "plan_day"
  | "reach_out"
  | "no_porn"
  | "no_alcohol"
  | "no_smoking"
  | "gaming_limit"
  | "environment"
  | "prepare_tomorrow"
  | "study"
  | "post_meal_walk"
  | "values_review"
  | "kindness";

export type SubstituteAction =
  | "read_10_min"
  | "walk_5_min"
  | "guided_breathing"
  | "message_someone"
  | "rehearsed_refusal";

export interface Quest {
  id: QuestId;
  pillar: Pillar;
  attributes: readonly [Attribute, Attribute];
  goal: QuestGoal;
  frequency: { start: number; target: number };
  scheduleRule?: "weekdays_only" | "first_week_only";
  anchorDefault: Anchor;
  /** Two-minute version in the goal's unit; null when it can't be expressed in that unit (yes/no, sleep times, steps, focus blocks). */
  minimalVersion: number | null;
  substitute?: Readonly<Record<RelapseTrigger, SubstituteAction>>;
  health?: HealthLink;
  filters: QuestFilters;
}

/** Calendar day in the device time zone, formatted `YYYY-MM-DD`. */
export type LocalDate = string;
/** Minutes since 00:00, from 0 to 1439. */
export type ClockMinutes = number;
/** Day of the program week, from 0 (the start day) to 6. */
export type DayOffset = number;

export const DOSE_LEVELS = [1, 2, 3, 4] as const;
export type DoseLevel = (typeof DOSE_LEVELS)[number];

export const PLAN_STEPS = ["base", "sleep", "focus", "area", "vice", "environment"] as const;
export type PlanStep = (typeof PLAN_STEPS)[number];

/** The quest's range for this program: `start` already carries the dose adjustment. */
export type PlanGoal =
  | { kind: "amount"; unit: AmountUnit; start: number; target: number; targetUnit?: AmountUnit }
  | { kind: "steps"; start: number; target: number }
  | { kind: "wake_time"; start: ClockMinutes; target: ClockMinutes }
  | { kind: "bedtime"; start: ClockMinutes; target: ClockMinutes }
  | { kind: "yes_no" };

export interface QuestSelection {
  questId: QuestId;
  step: PlanStep;
  /** null for base and sleep quests, which are never cut, and for quests swapped in during review. */
  score: number | null;
  /** Anchor picked by the person during review; wins over the anchor rule. */
  anchor?: Anchor;
}

export interface PlannedQuest {
  questId: QuestId;
  step: PlanStep;
  score: number | null;
  anchor: Anchor;
  goal: PlanGoal;
  /** Times in week 1. */
  frequency: number;
  /** Ascending. */
  days: readonly DayOffset[];
  flexible: boolean;
  substitute: SubstituteAction | null;
  minutes: number;
}

export interface Plan {
  startDate: LocalDate;
  /** Day 66. */
  endDate: LocalDate;
  doseLevel: DoseLevel;
  quests: readonly PlannedQuest[];
}
