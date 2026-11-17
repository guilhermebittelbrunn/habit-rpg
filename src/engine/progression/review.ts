import {
  ADVANCE_MIN_RATE,
  ASK_MAX_RATE,
  ASK_WEEKS,
  BASE_QUESTS,
  DAYS_RAMP_START_QUEST_WEEK,
  FLEXIBLE_RHYTHMS,
  GRADUATION_MIN_AUTOMATICITY,
  GRADUATION_WEEKS,
  HOLD_MIN_RATE,
  MAX_NEW_QUESTS,
  RAMP_START_QUEST_WEEK,
  SLEEP_RAMP_MIN_HOURS,
  STEP_RESTRICTED_QUESTS,
  SUGGEST_MIN_RATE,
  SUGGEST_WEEKS,
  SUGGESTIONS_PER_REVIEW,
  SWAP_MAX_LIKING,
  SWAP_WEEKS,
} from "../constants";
import { measuredSleepHours } from "../health";
import { questAlternatives } from "../planner/alternatives";
import { createAnchorPicker } from "../planner/anchors";
import { areaPillarsOf, coveredAttributes, eligibleQuests, type PlannerInput } from "../planner/context";
import { planGoal, questMinutes, weekFrequency } from "../planner/goals";
import { availableDays, spreadDays, startDayLimit } from "../planner/schedule";
import { scoreQuest } from "../planner/score";
import { currentTrainingDays } from "../planner/training";
import type {
  CompletionRecord,
  HealthDataSource,
  LocalDate,
  PastQuestReview,
  ProgramInfo,
  ProgramQuest,
  Quest,
  QuestId,
  QuestNotes,
  QuestOrigin,
  QuestReview,
  QuestStatusChange,
  ReviewChoices,
  ReviewOutcome,
  SubstituteAction,
  WeekItem,
  WeekPlan,
  WeekReviewResult,
  XpEntry,
} from "../types";
import { graduationXp, weekBonusXp } from "../xp/xp";
import { programQuestOf, validateProgramState } from "./day";
import { addWeekDay, goalAt, isSleepGoal, nextFrequency, rampLength, removeWeekDay } from "./ramp";
import { questWeekRate, weekRate } from "./rates";
import {
  catalogQuest,
  invalidProgress,
  validateLocalDate,
  validateNotes,
  validateSleepHours,
} from "./validate";
import {
  programDayNumber,
  programPhase,
  questWeekNumber,
  validateWeekNumber,
  weekLastDay,
  weekStartDate,
} from "./weeks";

export interface WeekReviewInput {
  /** Signals, profile and baseline of the program, for suggestions and new quests. */
  planner: PlannerInput;
  program: ProgramInfo;
  week: WeekPlan;
  quests: readonly ProgramQuest[];
  /** Completions inside the reviewed week. */
  completions: readonly CompletionRecord[];
  notes: Readonly<Partial<Record<QuestId, QuestNotes>>>;
  /** Review rows of the week before, by quest. */
  previous: Readonly<Partial<Record<QuestId, PastQuestReview>>>;
  /** Mean nightly sleep of the reviewed week; null without sleep data. */
  sleepHours: number | null;
  /** Source of `sleepHours`; only measured sleep holds the sleep ramp. */
  sleepSource: HealthDataSource | null;
}

const NO_NOTES: QuestNotes = { automaticity: null, liking: null };

function validateReviewInput(input: WeekReviewInput): void {
  validateProgramState({ program: input.program, weeks: [input.week], quests: input.quests });
  validateWeekNumber(input.program, input.week.weekNumber);
  validateLocalDate(input.week.startDate);
  for (const item of input.week.items) {
    catalogQuest(item.questId);
    programQuestOf(input.quests, item.questId);
  }
  for (const notes of Object.values(input.notes)) if (notes) validateNotes(notes);
  validateSleepHours(input.sleepHours);
}

function rateOf(review: PastQuestReview | undefined): number | null {
  return review && review.scheduled > 0 ? review.done / review.scheduled : null;
}

/** The condition held in each of the last `weeks` weeks; `values` starts with the reviewed week. */
function sustained(
  values: readonly (number | null)[],
  weeks: number,
  holds: (value: number) => boolean,
): boolean {
  const window = values.slice(0, weeks);
  return window.length === weeks && window.every((value) => value !== null && holds(value));
}

function outcomeFor(rate: number | null): Exclude<ReviewOutcome, "graduate" | "finished"> {
  if (rate === null) return "hold";
  if (rate >= ADVANCE_MIN_RATE) return "advance";
  return rate >= HOLD_MIN_RATE ? "hold" : "step_back";
}

function nextItemFor(
  input: WeekReviewInput,
  item: WeekItem,
  state: ProgramQuest,
  quest: Quest,
  move: { goalUp: boolean; dayUp: boolean; stepBack: boolean },
): WeekItem {
  const available = availableDays(quest, input.program.startDate, input.planner.signals.availableWeekdays);
  let { rampSteps, frequency, days } = item;
  if (move.goalUp) {
    rampSteps = Math.min(rampSteps + 1, rampLength(quest, state.goal, input.program.doseLevel));
  }
  if (move.dayUp) {
    const raised = nextFrequency(quest, frequency, available.length, 1);
    if (raised > frequency) {
      days = addWeekDay(days, available);
      frequency = days.length;
    }
  }
  if (move.stepBack) {
    rampSteps = Math.max(0, rampSteps - 1);
    const lowered = nextFrequency(quest, frequency, available.length, -1);
    if (lowered < frequency) {
      days = removeWeekDay(days);
      frequency = days.length;
    }
  }
  return {
    ...item,
    rampSteps,
    frequency,
    days,
    goal: goalAt(quest, state.goal, rampSteps, input.program.doseLevel),
  };
}

function suggestionFor(
  input: WeekReviewInput,
  reviews: readonly QuestReview[],
  nextItems: readonly WeekItem[],
  nextStart: LocalDate,
): QuestId | null {
  const triggered = reviews.some((review) => review.suggestsNewQuest || review.outcome === "graduate");
  const phase = programPhase(programDayNumber(input.program.startDate, nextStart));
  const suggestedSoFar = input.quests.filter((quest) => quest.origin === "suggestion").length;
  const slots = Math.min(SUGGESTIONS_PER_REVIEW, MAX_NEW_QUESTS - suggestedSoFar);
  if (!triggered || phase !== "building" || slots <= 0) return null;

  const { planner } = input;
  const inProgram = new Set(input.quests.map((quest) => quest.questId));
  const usedMinutes = nextItems.reduce(
    (sum, item) => sum + questMinutes(programQuestOf(input.quests, item.questId).goal),
    0,
  );
  const budget = planner.signals.dailyMinutes - usedMinutes;
  const context = {
    profile: planner.profile,
    areaPillars: areaPillarsOf(planner.signals),
    covered: coveredAttributes(nextItems.map((item) => item.questId)),
    modalities: planner.signals.modalities,
  };

  return (
    eligibleQuests(planner)
      .filter(
        (quest) =>
          !inProgram.has(quest.id) &&
          !BASE_QUESTS.includes(quest.id) &&
          !STEP_RESTRICTED_QUESTS.includes(quest.id),
      )
      .filter((quest) => questMinutes(planGoal(quest, input.program.doseLevel, planner)) <= budget)
      .map((quest, catalogOrder) => ({ id: quest.id, score: scoreQuest(quest, context), catalogOrder }))
      .sort((a, b) => b.score - a.score || a.catalogOrder - b.catalogOrder)
      .slice(0, slots)[0]?.id ?? null
  );
}

/** Week review: rate bands, graduation, sleep limit, swap and change prompts, the next week and its XP. */
export function reviewWeek(input: WeekReviewInput): WeekReviewResult {
  validateReviewInput(input);
  const { program, week } = input;
  const nextNumber = week.weekNumber + 1;
  const nextStart = weekStartDate(program.startDate, nextNumber);
  const hasNext = nextStart <= program.endDate;
  const lastDay = weekLastDay(program, week.weekNumber);
  const measuredSleep = measuredSleepHours(input.sleepHours, input.sleepSource);
  const programSelection = input.quests.map((quest) => ({
    questId: quest.questId,
    step: "area" as const,
    score: null,
  }));

  const reviews: QuestReview[] = [];
  const nextItems: WeekItem[] = [];
  const statusChanges: QuestStatusChange[] = [];
  const xp: XpEntry[] = [];

  for (const item of week.items) {
    const state = programQuestOf(input.quests, item.questId);
    if (state.status !== "active") continue;
    const quest = catalogQuest(item.questId);
    const { done, scheduled, rate } = questWeekRate(program, week, item, input.completions);
    const notes = input.notes[item.questId] ?? NO_NOTES;
    const previous = input.previous[item.questId];
    const rates = [rate, rateOf(previous)];
    const base = {
      questId: item.questId,
      done,
      scheduled,
      rate,
      automaticity: notes.automaticity,
      liking: notes.liking,
      sleepLimited: false,
      suggestsNewQuest: false,
      askToChange: false,
      swapOptions: [],
    };

    if (quest.scheduleRule === "first_week_only") {
      reviews.push({ ...base, outcome: "finished" });
      statusChanges.push({ questId: item.questId, status: "finished", date: lastDay });
      continue;
    }

    const graduates =
      sustained([notes.automaticity, previous?.automaticity ?? null], GRADUATION_WEEKS, (score) => {
        return score >= GRADUATION_MIN_AUTOMATICITY;
      }) && sustained(rates, GRADUATION_WEEKS, (value) => value >= ADVANCE_MIN_RATE);
    if (graduates) {
      reviews.push({ ...base, outcome: "graduate" });
      statusChanges.push({ questId: item.questId, status: "graduated", date: lastDay });
      xp.push(graduationXp(item.questId, week.weekNumber, lastDay));
      continue;
    }

    const outcome = outcomeFor(rate);
    const sleepGoal = isSleepGoal(state.goal);
    const questWeek = questWeekNumber(program, state, week.weekNumber);
    const rampOpen = sleepGoal || questWeek >= RAMP_START_QUEST_WEEK;
    const daysOpen = questWeek >= DAYS_RAMP_START_QUEST_WEEK;
    const sleepLimited =
      outcome === "advance" && sleepGoal && measuredSleep !== null && measuredSleep < SLEEP_RAMP_MIN_HOURS;
    const likesLittle = sustained([notes.liking, previous?.liking ?? null], SWAP_WEEKS, (score) => {
      return score <= SWAP_MAX_LIKING;
    });

    const askToChange = sustained(rates, ASK_WEEKS, (value) => value < ASK_MAX_RATE);
    const advances = outcome === "advance" && !sleepLimited;

    reviews.push({
      ...base,
      outcome,
      sleepLimited,
      suggestsNewQuest:
        outcome === "advance" && sustained(rates, SUGGEST_WEEKS, (value) => value >= SUGGEST_MIN_RATE),
      askToChange,
      swapOptions:
        hasNext && (likesLittle || askToChange)
          ? questAlternatives(input.planner, programSelection, item.questId)
          : [],
    });
    nextItems.push(
      nextItemFor(input, item, state, quest, {
        goalUp: advances && rampOpen,
        dayUp: advances && daysOpen,
        stepBack: outcome === "step_back",
      }),
    );
  }

  const totals = weekRate(reviews);
  xp.push(...weekBonusXp(week.weekNumber, lastDay, totals.done, totals.scheduled));

  return {
    weekNumber: week.weekNumber,
    ...totals,
    quests: reviews,
    statusChanges,
    nextWeek: hasNext ? { weekNumber: nextNumber, startDate: nextStart, items: nextItems } : null,
    suggestion: hasNext ? suggestionFor(input, reviews, nextItems, nextStart) : null,
    xp,
    addedQuests: [],
  };
}

function substituteOf(quest: Quest, planner: PlannerInput): SubstituteAction | null {
  const trigger = planner.signals.relapseTrigger;
  return quest.substitute && trigger !== null ? quest.substitute[trigger] : null;
}

/** Applies the person's answers to a review: accepted suggestion, swaps, pauses and removals. */
export function applyReviewChoices(
  input: WeekReviewInput,
  result: WeekReviewResult,
  choices: ReviewChoices,
): WeekReviewResult {
  validateReviewInput(input);
  const { program, planner } = input;
  const lastDay = weekLastDay(program, input.week.weekNumber);
  const inProgram = new Set(input.quests.map((quest) => quest.questId));
  const leaving = new Map<QuestId, QuestStatusChange>();
  const incoming: { questId: QuestId; origin: QuestOrigin }[] = [];

  const stillActive = (questId: QuestId) =>
    !leaving.has(questId) &&
    result.quests.some(
      (review) =>
        review.questId === questId && review.outcome !== "graduate" && review.outcome !== "finished",
    );
  const claim = (questId: QuestId, origin: QuestOrigin) => {
    if (inProgram.has(questId) || incoming.some((entry) => entry.questId === questId)) {
      throw invalidProgress("quest");
    }
    incoming.push({ questId, origin });
  };

  for (const swap of choices.swaps) {
    const review = result.quests.find((candidate) => candidate.questId === swap.from);
    if (!review || !stillActive(swap.from) || !review.swapOptions.includes(swap.to))
      throw invalidProgress("quest");
    leaving.set(swap.from, { questId: swap.from, status: "removed", date: lastDay });
    claim(swap.to, "swap");
  }
  const exits = [
    ...choices.pause.map((questId) => ({ questId, status: "paused" as const })),
    ...choices.remove.map((questId) => ({ questId, status: "removed" as const })),
  ];
  for (const { questId, status } of exits) {
    if (!stillActive(questId)) throw invalidProgress("quest");
    leaving.set(questId, { questId, status, date: lastDay });
  }
  if (choices.acceptSuggestion) {
    if (result.suggestion === null) throw invalidProgress("quest");
    claim(result.suggestion, "suggestion");
  }

  const statusChanges = [...result.statusChanges, ...leaving.values()];
  if (!result.nextWeek) {
    if (incoming.length > 0) throw invalidProgress("quest");
    return { ...result, statusChanges };
  }

  const nextWeek = result.nextWeek;
  const kept = nextWeek.items.filter((item) => !leaving.has(item.questId));
  const pickAnchor = createAnchorPicker(planner.signals);
  for (const item of kept)
    pickAnchor(catalogQuest(item.questId), programQuestOf(input.quests, item.questId).anchor);
  const weekdays = planner.signals.availableWeekdays;
  let spreadShift = kept.filter(
    (item) => item.frequency < availableDays(catalogQuest(item.questId), program.startDate, weekdays).length,
  ).length;
  const flexible = FLEXIBLE_RHYTHMS.includes(planner.signals.rhythm);
  const trainingDays = currentTrainingDays(planner);

  const added = incoming.map(({ questId, origin }) => {
    const quest = catalogQuest(questId);
    const goal = planGoal(quest, program.doseLevel, planner);
    const available = availableDays(quest, program.startDate, weekdays);
    const frequency = weekFrequency(
      quest,
      program.doseLevel,
      startDayLimit(quest, available, weekdays),
      trainingDays,
    );
    const shift = frequency < available.length ? spreadShift++ : 0;
    const programQuest: ProgramQuest = {
      questId,
      anchor: pickAnchor(quest),
      goal,
      substitute: substituteOf(quest, planner),
      startDate: nextWeek.startDate,
      status: "active",
      statusSince: null,
      origin,
    };
    const item: WeekItem = {
      questId,
      goal: goalAt(quest, goal, 0, program.doseLevel),
      frequency,
      days: spreadDays(available, frequency, shift),
      flexible,
      rampSteps: 0,
    };
    return { programQuest, item };
  });

  return {
    ...result,
    statusChanges,
    nextWeek: { ...nextWeek, items: [...kept, ...added.map(({ item }) => item)] },
    addedQuests: added.map(({ programQuest }) => programQuest),
  };
}
