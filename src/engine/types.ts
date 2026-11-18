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
  HealthGoal,
  HomeEquipment,
  LifeState,
  MindIssue,
  Modality,
  NoneOption,
  Obstacle,
  OutdoorAccess,
  PreferNotOption,
  PreferredTime,
  PurposeFocus,
  RecentActivity,
  RelapseTrigger,
  Restriction,
  Rhythm,
  SleepHelp,
  SleepQuality,
  SocialFocus,
  TrainingDays,
  Vice,
  WakeTarget,
  Weekday,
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

export type BodyMeasure = "heightCm" | "weightKg";

/** B8. The activity is required to continue; height and weight are optional whole numbers. */
export interface BodyAnswer {
  activity?: RecentActivity | PreferNotOption;
  heightCm?: number;
  weightKg?: number;
}

export interface Answers {
  A1?: LifeState;
  A2?: readonly Area[];
  B1?: readonly HealthGoal[];
  B2?: TrainingDays;
  B3?: Obstacle;
  B4?: readonly (Restriction | NoneOption)[];
  B5?: readonly (HomeEquipment | NoneOption)[];
  B6?: readonly (OutdoorAccess | NoneOption)[];
  B7?: readonly (Modality | NoneOption)[];
  B8?: BodyAnswer;
  C1?: readonly MindIssue[];
  C2?: readonly Coping[];
  D1?: readonly Vice[];
  D2?: RelapseTrigger;
  V1?: readonly (Vice | NoneOption)[];
  E1?: CrisisPhase;
  E2?: CrisisNeed;
  F1?: readonly WorkFocus[];
  G1?: SocialFocus;
  H1?: readonly PurposeFocus[];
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
  S12?: readonly Weekday[];
}
export type QuestionId = keyof Answers;

export interface WeightedArea {
  area: Area;
  weight: number;
}

export interface QuestionnaireSignals {
  lifeState: LifeState;
  areas: readonly WeightedArea[];
  healthGoals: readonly HealthGoal[];
  trainingDays: TrainingDays | null;
  obstacle: Obstacle | null;
  restrictions: readonly Restriction[];
  /** B5 and B6 together: what the equipment filters read. */
  equipment: readonly Equipment[];
  /** B7, without "no preference". */
  modalities: readonly Modality[];
  /** B8 activity; null when the person preferred not to say. */
  recentActivity: RecentActivity | null;
  heightCm: number | null;
  weightKg: number | null;
  mindIssues: readonly MindIssue[];
  coping: readonly Coping[];
  vices: readonly Vice[];
  relapseTrigger: RelapseTrigger | null;
  crisisPhase: CrisisPhase | null;
  crisisNeed: CrisisNeed | null;
  workFocuses: readonly WorkFocus[];
  socialFocus: SocialFocus | null;
  purposeFocuses: readonly PurposeFocus[];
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
  /** S12 days, as `weekdayOf` counts them (0 = Sunday), ascending. */
  availableWeekdays: readonly number[];
}

/** Where a health reading came from: simulated data never counts as a measurement. */
export const HEALTH_DATA_SOURCES = ["simulated", "appleHealth"] as const;
export type HealthDataSource = (typeof HEALTH_DATA_SOURCES)[number];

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

/** One session of a quest measured in time and speed; the distance is derived. */
export interface SessionGoal {
  minutes: number;
  speedKmh: number;
}

export type QuestGoal =
  | { kind: "amount"; unit: AmountUnit; start: number; target: number; targetUnit?: AmountUnit }
  | { kind: "steps_from_baseline"; startOffset: number; target: number }
  | { kind: "wake_time" }
  | { kind: "bedtime"; hoursBeforeWake: number }
  | { kind: "session" }
  | { kind: "yes_no" };

export interface HealthLink {
  metric: "water" | "sleep" | "steps" | "distance" | "workout" | "mindfulness";
  workoutType?: "strength" | "cycling";
}

export interface QuestFilters {
  excludeIf: readonly Restriction[];
  requiresEquipment: readonly Equipment[];
  /** Any one of these B7 answers makes the quest eligible; absent means no modality is required. */
  requiresAnyModality?: readonly Modality[];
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
  | "kindness"
  | "treadmill";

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

export const PLAN_STEPS = ["base", "sleep", "movement", "focus", "area", "vice", "environment"] as const;
export type PlanStep = (typeof PLAN_STEPS)[number];

/** The quest's range for this program: `start` already carries the dose adjustment. */
export type PlanGoal =
  | { kind: "amount"; unit: AmountUnit; start: number; target: number; targetUnit?: AmountUnit }
  | { kind: "steps"; start: number; target: number }
  | { kind: "wake_time"; start: ClockMinutes; target: ClockMinutes }
  | { kind: "bedtime"; start: ClockMinutes; target: ClockMinutes }
  | { kind: "session"; start: SessionGoal; target: SessionGoal }
  | { kind: "yes_no" };
export type SessionPlanGoal = Extract<PlanGoal, { kind: "session" }>;

export type ObstacleCue = Obstacle | RelapseTrigger;

/** Second if-then plan: "If <cue>, then <response>". */
export interface ObstaclePlan {
  cue: ObstacleCue;
  /** null: the response is the quest's minimal version. */
  substitute: SubstituteAction | null;
}

export interface QuestionProgress {
  /** 1-based position among the questions visible for these answers. */
  position: number;
  total: number;
}

export interface QuestSelection {
  questId: QuestId;
  step: PlanStep;
  /** null for base and sleep quests, which are never cut, and for quests swapped in during review. */
  score: number | null;
  /** Anchor picked by the person during review; wins over the anchor rule. */
  anchor?: Anchor;
  /** Days a week the person said they already do the quest, during review; wins over the suggestion. */
  currentDays?: number;
}

/** The "do you already do this?" question of one quest in the plan. */
export interface CurrentDaysQuestion {
  /** The answer in effect: the person's, else the suggestion, never above `max`. */
  value: number;
  /** Highest option: the quest target or the days available, whichever is lower. */
  max: number;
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

/** One day of a quest's first week, counted from Day 1. */
export interface WeekOneDay {
  date: LocalDate;
  scheduled: boolean;
}

export interface Plan {
  startDate: LocalDate;
  /** Day 66. */
  endDate: LocalDate;
  doseLevel: DoseLevel;
  quests: readonly PlannedQuest[];
}

/** The plan with the Day 1 picked at the end of the onboarding, before it is saved. */
export interface JourneySummary {
  /** The plan composed with the chosen Day 1; the one saved on confirmation. */
  plan: Plan;
  startDate: LocalDate;
  /** Day 66. */
  endDate: LocalDate;
  day1: AttributeScores;
  /** Day 1 plus every week 1 day repeated until Day 66, at 100%. */
  projection: AttributeScores;
}

/** The program that follows a finished one, before it is saved. */
export interface NextCycle {
  program: ProgramInfo;
  /** Quests still in formation: the start of their week 1 is kept and the goal range starts at the goal reached. */
  quests: readonly ProgramQuest[];
  /** Week 1. */
  week: WeekPlan;
}

export const ENERGY_LEVELS = ["low", "normal", "high"] as const;
export type Energy = (typeof ENERGY_LEVELS)[number];

export const QUEST_STATUSES = ["active", "graduated", "paused", "removed", "finished"] as const;
export type QuestStatus = (typeof QUEST_STATUSES)[number];

export const QUEST_ORIGINS = ["plan", "suggestion", "swap"] as const;
export type QuestOrigin = (typeof QUEST_ORIGINS)[number];

export const PROGRAM_PHASES = ["foundation", "building", "consolidation", "after"] as const;
export type ProgramPhase = (typeof PROGRAM_PHASES)[number];

/** Program phases that open a screen the first time the app opens in them; "after" is the end of the cycle. */
export const PHASE_SCREENS = ["building", "consolidation", "after"] as const;
export type PhaseScreen = (typeof PHASE_SCREENS)[number];

/** Phases inside the 66 days. */
export type ActivePhase = Exclude<ProgramPhase, "after">;

export const STREAK_CONTRACTS = [7, 14, 30, 50] as const;
export type StreakContract = (typeof STREAK_CONTRACTS)[number];

export interface ContractOption {
  days: StreakContract;
  /** Bonus paid when the overall streak reaches `days`. */
  xp: number;
}

/** One quest in one week of the program. `goal` is the ramp value; the minimal phase is derived, not stored. */
export interface WeekItem {
  questId: QuestId;
  /** Number in the goal's unit or minutes since 00:00 (a session's minutes); null for yes/no quests. */
  goal: number | null;
  frequency: number;
  /** Ascending offsets from the program's start weekday. */
  days: readonly DayOffset[];
  flexible: boolean;
  /** Approved steps of the goal ramp. */
  rampSteps: number;
}

export interface WeekPlan {
  weekNumber: number;
  startDate: LocalDate;
  items: readonly WeekItem[];
}

export interface ProgramInfo {
  startDate: LocalDate;
  endDate: LocalDate;
  doseLevel: DoseLevel;
  streakContract: StreakContract | null;
}

export interface ProgramQuest {
  questId: QuestId;
  anchor: Anchor;
  goal: PlanGoal;
  substitute: SubstituteAction | null;
  /** First day of the quest's week 1. */
  startDate: LocalDate;
  status: QuestStatus;
  /** Day of the last status change; for graduated quests, the graduation date. */
  statusSince: LocalDate | null;
  origin: QuestOrigin;
}

export interface CompletionRecord {
  questId: QuestId;
  date: LocalDate;
  /** Done as the minimal version on a difficult day. */
  minimal: boolean;
}

/** Amount recorded by hand for a quest on a day, in the goal's unit. */
export interface AmountRecord {
  questId: QuestId;
  date: LocalDate;
  amount: number;
}

export const SESSION_ENTRY_KINDS = ["time_speed", "distance"] as const;
export type SessionEntryKind = (typeof SESSION_ENTRY_KINDS)[number];

/** What was done in a session: time and speed, with the distance derived, or the distance alone. */
export type SessionEntry =
  | { kind: "time_speed"; minutes: number; speedKmh: number }
  | { kind: "distance"; distanceKm: number };

/** Session recorded by hand for a quest on a day. */
export interface SessionRecord {
  questId: QuestId;
  date: LocalDate;
  entry: SessionEntry;
}

/** The day's record of a session quest, as the quest screen shows it. */
export interface SessionLogView {
  entry: SessionEntry;
  /** Exact distance in km: typed, or derived from time and speed. */
  distanceKm: number;
  /** The record reaches the time or the distance of the day's session. */
  met: boolean;
}

export interface QuestNotes {
  automaticity: number | null;
  liking: number | null;
}

export interface PastQuestReview extends QuestNotes {
  done: number;
  scheduled: number;
}

export const REVIEW_OUTCOMES = ["graduate", "advance", "hold", "step_back", "finished"] as const;
export type ReviewOutcome = (typeof REVIEW_OUTCOMES)[number];

export interface QuestReview extends QuestNotes {
  questId: QuestId;
  done: number;
  scheduled: number;
  /** null when nothing was scheduled. */
  rate: number | null;
  outcome: ReviewOutcome;
  /** Advanced without moving because of the sleep limit. */
  sleepLimited: boolean;
  /** At least 95% for two weeks: triggers a new-quest suggestion. */
  suggestsNewQuest: boolean;
  /** Under 25% for two weeks: ask to pause, swap or remove. */
  askToChange: boolean;
  /** Same-pillar swap options, offered with liking at most 2 for two weeks or with `askToChange`. */
  swapOptions: readonly QuestId[];
}

export const XP_KINDS = [
  "quest",
  "start_bonus",
  "full_day",
  "week",
  "graduation",
  "streak_milestone",
] as const;
export type XpKind = (typeof XP_KINDS)[number];

export interface XpEntry {
  kind: XpKind;
  amount: number;
  date: LocalDate;
  questId: QuestId | null;
  weekNumber: number | null;
  streakDays: number | null;
}

export interface QuestStatusChange {
  questId: QuestId;
  status: Exclude<QuestStatus, "active">;
  date: LocalDate;
}

export interface WeekReviewResult {
  weekNumber: number;
  done: number;
  scheduled: number;
  quests: readonly QuestReview[];
  statusChanges: readonly QuestStatusChange[];
  /** null when the next week would start after Day 66. */
  nextWeek: WeekPlan | null;
  /** At most one per review. */
  suggestion: QuestId | null;
  /** Week bonus and graduation XP. */
  xp: readonly XpEntry[];
  /** Quests that join the program in the next week (empty until choices are applied). */
  addedQuests: readonly ProgramQuest[];
}

export interface QuestSwap {
  from: QuestId;
  to: QuestId;
}

export interface ReviewChoices {
  acceptSuggestion: boolean;
  swaps: readonly QuestSwap[];
  pause: readonly QuestId[];
  remove: readonly QuestId[];
}

/** Reasons an advance left the goal and the frequency where they were. */
export const ADVANCE_HOLDS = ["ramp_not_started", "sleep_limit", "at_target"] as const;
export type AdvanceHold = (typeof ADVANCE_HOLDS)[number];

/** A week waiting for its review. */
export interface PendingReview {
  weekNumber: number;
  /** Items in force during the reviewed week, numbered and dated as that week. */
  week: WeekPlan;
  lastDay: LocalDate;
  /** "Not now" is open while the last day of the week still accepts changes. */
  canDefer: boolean;
}

export interface WeekGoalView {
  goal: number | null;
  frequency: number;
  /** The week asks for the minimal version (weeks 1 to 3 of the quest). */
  minimalPhase: boolean;
  /** The week's session, the minimal one in the minimal phase; null for quests without a session goal. */
  session: SessionGoal | null;
}

/** What the result card of a quest shows after the review. */
export interface ReviewCard {
  questId: QuestId;
  outcome: ReviewOutcome;
  done: number;
  scheduled: number;
  /** Rounded down; null when nothing was scheduled. */
  percent: number | null;
  goalDisplay: GoalDisplay;
  current: WeekGoalView;
  /** null when the quest leaves the plan or the program ends. */
  next: WeekGoalView | null;
  /** Why an advance changed nothing; null otherwise. */
  advanceHold: AdvanceHold | null;
  /** Date, in the next week, of the day the quest gained; null when it gained none. */
  newDay: LocalDate | null;
  /** The goal took a step of its ramp and the next week's goal differs from this week's. */
  goalRaised: boolean;
  askToChange: boolean;
  swapOptions: readonly QuestId[];
}

/** What the suggested quest asks in its first week, if accepted. */
export interface SuggestionStart {
  questId: QuestId;
  goalDisplay: GoalDisplay;
  start: WeekGoalView;
}

export type QuestDecision =
  | { kind: "keep" }
  | { kind: "swap"; to: QuestId }
  | { kind: "pause" }
  | { kind: "remove" };

export interface DayQuest {
  questId: QuestId;
  anchor: Anchor;
  /** Value the day asks for: the minimal version in weeks 1 to 3 and on difficult days, else the week's goal. */
  dayGoal: number | null;
  weekGoal: number | null;
  /** Times per week in the week in force. */
  frequency: number;
  minimalPhase: boolean;
  /** Week of the quest, from 1. Reminders read it for the three daily-reminder weeks. */
  questWeek: number;
  flexible: boolean;
  /** The minimal version is asked only because the day is difficult; completing it is a minimal completion. */
  difficultMinimal: boolean;
  /** The session the day asks for, minimal version included; null for quests without a session goal. */
  session: SessionGoal | null;
}

export const SKIP_REASONS = ["no_time", "unwell", "away", "other"] as const;
export type SkipReason = (typeof SKIP_REASONS)[number];

export interface SkipRecord {
  questId: QuestId;
  date: LocalDate;
  reason: SkipReason | null;
}

export const DAY_ACCESSES = ["today", "yesterday", "past", "future", "outside"] as const;
export type DayAccess = (typeof DAY_ACCESSES)[number];

export const QUEST_DAY_STATUSES = ["todo", "done", "skipped"] as const;
export type QuestDayStatus = (typeof QUEST_DAY_STATUSES)[number];

export type GoalDisplay =
  | { kind: "amount"; unit: AmountUnit; limit: boolean }
  | { kind: "steps" }
  | { kind: "clock" }
  | { kind: "session" }
  | { kind: "check" };

export interface BoardQuest extends DayQuest {
  status: QuestDayStatus;
  /** Completed as the minimal version on a difficult day. */
  doneMinimal: boolean;
  skipReason: SkipReason | null;
  attributes: readonly [Attribute, Attribute];
  goalDisplay: GoalDisplay;
  /** Streak of the quest as of today. */
  streak: number;
  /** null for quests without partial amounts. */
  amount: QuestAmountView | null;
  /** Completing, undoing, skipping and recording are open for this quest on the day. */
  editable: boolean;
}

/** Progress of a quest that accepts partial amounts. */
export interface QuestAmountView {
  /** Recorded on the day, in the goal's unit. */
  amount: number;
  /** The day's goal: the minimal version in weeks 1 to 3 and on difficult days. */
  goal: number;
  /** One tap. */
  step: number;
  /** amount / goal, from 0 to 1. */
  progress: number;
}

export interface AnchorGroup {
  anchor: Anchor;
  quests: readonly BoardQuest[];
}

export interface DayBoard {
  date: LocalDate;
  /** null outside the program. */
  dayNumber: number | null;
  access: DayAccess;
  difficult: boolean;
  /** Every quest of the day is done. */
  fullDay: boolean;
  todo: readonly AnchorGroup[];
  done: readonly AnchorGroup[];
  skipped: readonly AnchorGroup[];
  /** Quests still to do that start a rescue today, in plan order; empty on any other day. */
  rescue: readonly QuestId[];
}

/** Day bonuses (full day and streak milestone) of one day. */
export interface DayXp {
  date: LocalDate;
  entries: readonly XpEntry[];
}

/** Quest XP and start bonus of a quest's completion on one day. */
export interface CompletionDayXp {
  date: LocalDate;
  entries: readonly XpEntry[];
}

export interface CompletionRate {
  done: number;
  scheduled: number;
  /** Whole percent rounded down; null when nothing was scheduled. */
  percent: number | null;
}

export interface CommitmentProgress extends CompletionRate {
  /** Whole percent of the plan the commitment asks for. */
  targetPercent: number;
  /** done / scheduled reached the target; null while no day is closed. */
  meetsTarget: boolean | null;
  /** Day 66 is over: the numbers are final. */
  finished: boolean;
  /** Day 66. */
  endDate: LocalDate;
}

export interface WeekCompletion extends CompletionRate {
  weekNumber: number;
  /** The week still has today or later days in the program. */
  inProgress: boolean;
}

export interface PillarCompletion extends CompletionRate {
  pillar: Pillar;
}

/** Rates over the closed days of the program: Day 1 up to yesterday, capped at Day 66. */
export interface CompletionHistory {
  /** Weeks with at least one closed day, ascending. */
  weeks: readonly WeekCompletion[];
  /** Every pillar, in `PILLARS` order. */
  pillars: readonly PillarCompletion[];
}

/** One day of the consistency chart. */
export interface ConsistencyDay extends CompletionRate {
  date: LocalDate;
  /** null before Day 1 or after Day 66. */
  dayNumber: number | null;
  /** Today, still open: its rate can still grow. */
  open: boolean;
}

export interface DailyConsistency {
  /** CONSISTENCY_DAYS days, oldest first, ending today (Day 66 once the program is over). */
  days: readonly ConsistencyDay[];
  /** Closed days of the window only, as the other Insight rates. */
  rate: CompletionRate;
}

export const RATE_STANDINGS = ["advancing", "steady", "lowest"] as const;
export type RateStanding = (typeof RATE_STANDINGS)[number];

export interface QuestRateRow extends CompletionRate {
  questId: QuestId;
  standing: RateStanding;
}

export interface PillarRateRow extends CompletionRate {
  pillar: Pillar;
  standing: RateStanding;
}

/** Rates of the week of the last closed day, counting only its closed days. */
export interface WeekBreakdown {
  weekNumber: number;
  /** Quests scheduled at least once in those days, in plan order. */
  quests: readonly QuestRateRow[];
  /** Pillars with at least one scheduled quest, in `PILLARS` order. */
  pillars: readonly PillarRateRow[];
  /** The quest with the lowest rate under ADVANCE_MIN_RATE; null when none is under it. */
  lowestQuestId: QuestId | null;
}

export interface ProfileProgress {
  /** Day of the program, from 1 to PROGRAM_DAYS. */
  dayNumber: number;
  totalDays: number;
  /** Completions of the program up to today, minimal ones included. */
  doneCount: number;
}

export const CALENDAR_DAY_STATUSES = ["done", "missed", "today", "future", "off"] as const;
export type CalendarDayStatus = (typeof CALENDAR_DAY_STATUSES)[number];

export interface CalendarDay {
  date: LocalDate;
  dayNumber: number;
  status: CalendarDayStatus;
}

export interface CalendarWeek {
  weekNumber: number;
  /** Up to 7 days; the last week stops at Day 66. */
  days: readonly CalendarDay[];
  done: number;
  missed: number;
}

export interface QuestCalendar {
  questId: QuestId;
  weeks: readonly CalendarWeek[];
  done: number;
  missed: number;
}

/** One of the last days up to a date on the quest screen. */
export interface RecentQuestDay {
  date: LocalDate;
  /** null before Day 1 or after Day 66. */
  status: CalendarDayStatus | null;
}

/** Done and scheduled in the program week of a date, as the weekly review counts them. */
export interface QuestWeekProgress {
  weekNumber: number;
  done: number;
  scheduled: number;
}

export interface QuestDetail {
  questId: QuestId;
  access: DayAccess;
  /** The quest on the date's board; null when the date does not schedule it. */
  day: BoardQuest | null;
  /** null outside the program or when the week's plan has no item for the quest. */
  week: QuestWeekProgress | null;
  /** XP of a completion on the date, or of the one already there; null when `day` is null. */
  xp: number | null;
  /** RECENT_QUEST_DAYS days ending on the date, oldest first. */
  recent: readonly RecentQuestDay[];
  recentDone: number;
  recentMissed: number;
  /** The session recorded on the date; null without a record or for quests without a session goal. */
  sessionLog: SessionLogView | null;
}

export interface CalendarMonthDay {
  date: LocalDate;
  dayOfMonth: number;
  /** Days outside the program are "off". */
  status: CalendarDayStatus;
}

export interface CalendarMonth {
  /** `YYYY-MM`. */
  month: string;
  /** First day of the first row: the Sunday on or before the 1st. */
  firstRowStart: LocalDate;
  /** Rows of 7 days from Sunday; null pads the days of the months around it. */
  weeks: readonly (readonly (CalendarMonthDay | null)[])[];
}

export interface QuestWeekGoal extends WeekGoalView {
  weekNumber: number;
  done: number;
  scheduled: number;
  /** The week still has today or later days. */
  inProgress: boolean;
}

export interface QuestHistory {
  questId: QuestId;
  calendar: QuestCalendar;
  /** Every month the program touches, in order. */
  months: readonly CalendarMonth[];
  /** Closed days only, as the Insight rates. */
  rate: CompletionRate;
  streak: number;
  /** From the quest's first week up to today's week, while the quest was live. */
  weeks: readonly QuestWeekGoal[];
}

export interface AttributeInsight {
  day1: AttributeScores;
  current: AttributeScores;
  /** null after Day 66. */
  projection: AttributeScores | null;
}

export interface FormedHabit {
  questId: QuestId;
  /** Last day of the reviewed week in which the quest graduated. */
  graduatedOn: LocalDate;
}

export const REMINDER_KINDS = ["daily", "rescue"] as const;
export type ReminderKind = (typeof REMINDER_KINDS)[number];

export type AnchorTimes = Readonly<Record<Anchor, ClockMinutes>>;
/** Times the person changed; the other anchors use the default. */
export type AnchorTimeOverrides = Readonly<Partial<Record<Anchor, ClockMinutes>>>;

export interface ReminderItem {
  kind: ReminderKind;
  questId: QuestId;
  anchor: Anchor;
  date: LocalDate;
  /** Minutes since 00:00 on `date`. */
  minutes: ClockMinutes;
  /** Time the sleep quests ask for that week; null for the others. */
  clock: ClockMinutes | null;
  /** True when the goal of `date` is the quest's minimal version: weeks 1 to 3 of a quest that has one. */
  minimal: boolean;
}

export interface BackupReminderInput {
  /** Local day of the last export or import; null when this device never had one. */
  lastBackupOn: LocalDate | null;
  /** Day 1 of the first program on the device; null before any program. */
  firstProgramStart: LocalDate | null;
  today: LocalDate;
}

export interface BackupReminder {
  lastBackupOn: LocalDate | null;
  /** Days from the last backup (or, without one, from the first Day 1) to today. */
  daysSince: number;
}

export const SHADOW_STAGES = ["strong", "weak", "fading"] as const;
export type ShadowStage = (typeof SHADOW_STAGES)[number];

/** Stages of the fox companion, smallest first. */
export const COMPANION_STAGES = ["kit", "young", "adult"] as const;
export type CompanionStage = (typeof COMPANION_STAGES)[number];

/** Chapters of the story, one per week of the 66-day program. */
export const STORY_CHAPTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export type StoryChapter = (typeof STORY_CHAPTERS)[number];
/** A chapter of the 66 days, or the epilogue shown when the next cycle starts. */
export type StoryCover = StoryChapter | "epilogue";

/** The shadow of a quest tied to a vice marked in D1 or V1. */
export interface ViceShadow {
  questId: QuestId;
  vice: Vice;
  stage: ShadowStage;
  streak: number;
  /** Occurrences in a row still needed for the next stage; null at the last stage. */
  toNextStage: number | null;
}

/** A shadow that changed stage during a reviewed week. */
export interface ShadowChange {
  questId: QuestId;
  vice: Vice;
  from: ShadowStage;
  to: ShadowStage;
}
