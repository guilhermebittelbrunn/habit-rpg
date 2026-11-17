import { QUEST_CATALOG } from "@/engine/catalog";
import { AREA_WEIGHTS_BY_RANK } from "@/engine/constants";
import { composePlan, initialGoalValue, type PlannerInput, planGoal } from "@/engine/planner";
import type { WeekReviewInput } from "@/engine/progression";
import { weekStartDate } from "@/engine/progression";
import type { Area } from "@/engine/questionnaire";
import type {
  Answers,
  HealthBaselineInput,
  Plan,
  Profile,
  ProgramInfo,
  ProgramQuest,
  QuestId,
  QuestionnaireSignals,
  QuestSelection,
  WeekItem,
  WeekPlan,
  WeightedArea,
} from "@/engine/types";

/** Complete, valid answers with a single area (Career) and neutral choices everywhere else. */
export function answersBuilder(overrides: Answers = {}): Answers {
  return {
    A1: "neutral",
    A2: ["career"],
    F1: ["concentration"],
    V1: ["none"],
    B2: "days_2_3",
    B5: ["none"],
    B6: ["none"],
    B7: ["none"],
    B8: { activity: "prefer_not" },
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
    S12: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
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
    healthGoals: [],
    trainingDays: null,
    obstacle: null,
    restrictions: [],
    equipment: [],
    modalities: [],
    recentActivity: null,
    heightCm: null,
    weightKg: null,
    mindIssues: [],
    coping: [],
    vices: [],
    relapseTrigger: null,
    crisisPhase: null,
    crisisNeed: null,
    workFocuses: [],
    socialFocus: null,
    purposeFocuses: [],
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
    availableWeekdays: [0, 1, 2, 3, 4, 5, 6],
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
    healthSource: null,
    medianWakeTime: null,
    startDate: "2026-11-09",
    ...overrides,
  };
}

const PROGRAM_START = "2026-11-09";

/** Program of dose level 2 starting on Monday 2026-11-09, with Day 66 on 2027-01-13 and no streak contract. */
export function programInfoBuilder(overrides: Partial<ProgramInfo> = {}): ProgramInfo {
  return {
    startDate: PROGRAM_START,
    endDate: "2027-01-13",
    doseLevel: 2,
    streakContract: null,
    ...overrides,
  };
}

/** Wakes at 09:30 with a 7–8 h target and walks 8,000 steps a day: every quest has a goal at dose level 2. */
const RANGE_INPUT: PlannerInput = plannerInputBuilder({
  signals: signalsBuilder({ wakeTarget: "between_7_8", sleepHelp: "sleep_more" }),
  baseline: baselineBuilder(),
  healthSource: "appleHealth",
  medianWakeTime: "09:30",
});

export function programQuestBuilder(questId: QuestId, overrides: Partial<ProgramQuest> = {}): ProgramQuest {
  const quest = QUEST_CATALOG.find((candidate) => candidate.id === questId);
  if (!quest) throw new Error(`unknown quest ${questId}`);
  return {
    questId,
    anchor: "wake_up",
    goal: planGoal(quest, 2, RANGE_INPUT),
    substitute: null,
    startDate: PROGRAM_START,
    status: "active",
    statusSince: null,
    origin: "plan",
    ...overrides,
  };
}

/** Every day of the week, at the start of the quest's range. */
export function weekItemBuilder(questId: QuestId, overrides: Partial<WeekItem> = {}): WeekItem {
  const { goal } = programQuestBuilder(questId);
  return {
    questId,
    goal: initialGoalValue(goal),
    frequency: 7,
    days: [0, 1, 2, 3, 4, 5, 6],
    flexible: false,
    rampSteps: 0,
    ...overrides,
  };
}

export function weekPlanBuilder(weekNumber: number, items: readonly WeekItem[]): WeekPlan {
  return { weekNumber, startDate: weekStartDate(PROGRAM_START, weekNumber), items };
}

/** The program, its quests and week 1, as the planner writes them for a plan. */
export function planToProgram(plan: Plan): { program: ProgramInfo; quests: ProgramQuest[]; week: WeekPlan } {
  return {
    program: {
      startDate: plan.startDate,
      endDate: plan.endDate,
      doseLevel: plan.doseLevel,
      streakContract: null,
    },
    quests: plan.quests.map((quest) => ({
      questId: quest.questId,
      anchor: quest.anchor,
      goal: quest.goal,
      substitute: quest.substitute,
      startDate: plan.startDate,
      status: "active",
      statusSince: null,
      origin: "plan",
    })),
    week: {
      weekNumber: 1,
      startDate: plan.startDate,
      items: plan.quests.map((quest) => ({
        questId: quest.questId,
        goal: initialGoalValue(quest.goal),
        frequency: quest.frequency,
        days: quest.days,
        flexible: quest.flexible,
        rampSteps: 0,
      })),
    },
  };
}

const REVIEW_SELECTION: readonly QuestSelection[] = [
  { questId: "water", step: "base", score: null },
  { questId: "social_media", step: "base", score: null },
  { questId: "reading", step: "focus", score: null },
];

/** Week 1 of a plan with water, social media and reading: no completions, no notes, no measured sleep. */
export function reviewInputBuilder(overrides: Partial<WeekReviewInput> = {}): WeekReviewInput {
  const planner = plannerInputBuilder();
  const { program, quests, week } = planToProgram(composePlan(planner, REVIEW_SELECTION));
  return {
    planner,
    program,
    week,
    quests,
    completions: [],
    notes: {},
    previous: {},
    sleepHours: null,
    sleepSource: "appleHealth",
    ...overrides,
  };
}
