export const LIFE_STATES = ["satisfied", "improving", "neutral", "sad", "rock_bottom"] as const;
export const AREAS = [
  "health",
  "mental",
  "discipline",
  "career",
  "study",
  "relationships",
  "purpose",
  "crisis",
] as const;
export const HEALTH_GOALS = [
  "lose_weight",
  "gain_strength",
  "conditioning",
  "energy_sleep",
  "appearance",
] as const;
export const TRAINING_DAYS = ["days_0", "days_1", "days_2_3", "days_4_plus"] as const;
/** B2 ids of questionnaire version 1, in the order of TRAINING_DAYS. */
export const FITNESS_LEVELS_V1 = ["beginner", "inconsistent", "sometimes", "active"] as const;
export const OBSTACLES = ["no_time", "no_motivation", "dont_know_how", "give_up_fast", "injury"] as const;
export const RESTRICTIONS = [
  "knee",
  "ankle",
  "hip",
  "back",
  "shoulder",
  "joints",
  "heart_breathing",
  "limited_mobility",
  "pregnancy_postpartum",
  "other_limitation",
] as const;
/** B5: what the person has at home to exercise with. */
export const HOME_EQUIPMENT = ["treadmill", "bike", "dumbbells", "resistance_band", "pull_up_bar"] as const;
/** B6: places outside home the person can use. */
export const OUTDOOR_ACCESS = ["gym", "pool", "park_street"] as const;
/** Everything a quest can require: home equipment (B5) and access outside home (B6). */
export const EQUIPMENT = [...HOME_EQUIPMENT, ...OUTDOOR_ACCESS] as const;
/** B7: the kinds of exercise the person prefers. */
export const MODALITIES = [
  "walk_street",
  "run",
  "treadmill",
  "bike",
  "weights",
  "bodyweight",
  "swimming",
  "stretch_yoga",
] as const;
/** B8: activity in the last 3 months, from the least to the most active. */
export const RECENT_ACTIVITIES = ["still", "light_walks", "some_training", "regular_training"] as const;
export const MIND_ISSUES = ["anxiety", "stress", "sadness", "loneliness", "anger"] as const;
export const COPING = ["nothing", "phone", "exercise", "talking", "substances"] as const;
export const VICES = [
  "social_media",
  "porn",
  "smoking",
  "gaming",
  "junk_food",
  "alcohol",
  "procrastination",
] as const;
export const RELAPSE_TRIGGERS = ["stress", "boredom", "alone", "late_night", "social_pressure"] as const;
export const CRISIS_PHASES = ["surviving", "stabilizing", "ready_to_rebuild", "looking_ahead"] as const;
export const CRISIS_NEEDS = ["structure", "process_emotions", "basic_health", "purpose", "support"] as const;
export const WORK_FOCUSES = ["concentration", "organization", "read_more", "learn_new"] as const;
export const SOCIAL_FOCUSES = ["family_friends", "meet_people", "partner"] as const;
export const PURPOSE_FOCUSES = [
  "faith",
  "helping_others",
  "building",
  "family",
  "still_discovering",
] as const;
export const SLEEP_QUALITIES = ["good", "ok", "poor", "irregular"] as const;
export const SLEEP_HELP = ["wake_earlier", "sleep_more", "no"] as const;
export const WAKE_TARGETS = ["between_5_6", "between_6_7", "between_7_8", "after_8"] as const;
export const DIETS = ["healthy", "inconsistent", "convenience", "not_thinking"] as const;
export const RHYTHMS = ["very", "mostly", "weekly_changes", "shifts", "chaotic"] as const;
export const DISCIPLINE_LEVELS = [
  "stuck_on_basics",
  "need_structure",
  "disciplined",
  "high_performance",
] as const;
export const CHALLENGE_LEVELS = ["light", "gradual", "hard", "max"] as const;
export const DAILY_MINUTES_OPTIONS = ["min_15", "min_30", "min_45", "min_60_plus"] as const;
export const PREFERRED_TIMES = ["morning", "afternoon", "evening", "any"] as const;
export const ANCHORS = [
  "wake_up",
  "breakfast",
  "arrive_work",
  "lunch",
  "arrive_home",
  "dinner",
  "brush_teeth_night",
  "bedtime",
] as const;
/** S12 options, Monday to Sunday. */
export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export const WEEKDAY_SHORTCUTS = [
  { id: "work_days", options: ["mon", "tue", "wed", "thu", "fri"] },
  { id: "mon_wed_fri", options: ["mon", "wed", "fri"] },
  { id: "every_day", options: WEEKDAYS },
] as const satisfies readonly { id: string; options: readonly Weekday[] }[];
export const NONE_OPTION = "none";
/** The B8 answer that skips the activity level. */
export const PREFER_NOT_OPTION = "prefer_not";
/** The exclusive answer of C2. Not `none`: answers stored before C2 took several options already use this id. */
export const NO_COPING = "nothing";

export type LifeState = (typeof LIFE_STATES)[number];
export type Area = (typeof AREAS)[number];
export type HealthGoal = (typeof HEALTH_GOALS)[number];
export type TrainingDays = (typeof TRAINING_DAYS)[number];
export type Obstacle = (typeof OBSTACLES)[number];
export type Restriction = (typeof RESTRICTIONS)[number];
export type HomeEquipment = (typeof HOME_EQUIPMENT)[number];
export type OutdoorAccess = (typeof OUTDOOR_ACCESS)[number];
export type Equipment = (typeof EQUIPMENT)[number];
export type Modality = (typeof MODALITIES)[number];
export type RecentActivity = (typeof RECENT_ACTIVITIES)[number];
export type MindIssue = (typeof MIND_ISSUES)[number];
export type Coping = (typeof COPING)[number];
export type Vice = (typeof VICES)[number];
export type RelapseTrigger = (typeof RELAPSE_TRIGGERS)[number];
export type CrisisPhase = (typeof CRISIS_PHASES)[number];
export type CrisisNeed = (typeof CRISIS_NEEDS)[number];
export type WorkFocus = (typeof WORK_FOCUSES)[number];
export type SocialFocus = (typeof SOCIAL_FOCUSES)[number];
export type PurposeFocus = (typeof PURPOSE_FOCUSES)[number];
export type SleepQuality = (typeof SLEEP_QUALITIES)[number];
export type SleepHelp = (typeof SLEEP_HELP)[number];
export type WakeTarget = (typeof WAKE_TARGETS)[number];
export type Diet = (typeof DIETS)[number];
export type Rhythm = (typeof RHYTHMS)[number];
export type DisciplineLevel = (typeof DISCIPLINE_LEVELS)[number];
export type ChallengeLevel = (typeof CHALLENGE_LEVELS)[number];
export type DailyMinutesOption = (typeof DAILY_MINUTES_OPTIONS)[number];
export type PreferredTime = (typeof PREFERRED_TIMES)[number];
export type Anchor = (typeof ANCHORS)[number];
export type Weekday = (typeof WEEKDAYS)[number];
export type NoneOption = typeof NONE_OPTION;
export type PreferNotOption = typeof PREFER_NOT_OPTION;
