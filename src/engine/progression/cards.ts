import { addDays } from "../calendar";
import { RAMP_START_QUEST_WEEK } from "../constants";
import type {
  AdvanceHold,
  LocalDate,
  PlanGoal,
  ProgramQuest,
  QuestReview,
  ReviewCard,
  SuggestionStart,
  WeekGoalView,
  WeekItem,
  WeekReviewResult,
} from "../types";
import { goalDisplay } from "./board";
import { isMinimalPhase, type ProgramState, programQuestOf } from "./day";
import { isSleepGoal, sameSession, weekSession } from "./ramp";
import { applyReviewChoices, type WeekReviewInput } from "./review";
import { catalogQuest, invalidProgress } from "./validate";
import { questWeekNumber } from "./weeks";

/** Whole percent, rounded down so a week under the advance band never shows the band's number. */
export function ratePercent(done: number, scheduled: number): number | null {
  return scheduled > 0 ? Math.floor((done * 100) / scheduled) : null;
}

function goalView(
  state: ProgramState,
  item: WeekItem,
  quest: ProgramQuest,
  weekNumber: number,
): WeekGoalView {
  const minimalPhase = isMinimalPhase(state, { item, quest, weekNumber });
  return {
    goal: item.goal,
    frequency: item.frequency,
    minimalPhase,
    session: weekSession(quest.goal, item.rampSteps, minimalPhase, catalogQuest(item.questId).minimalVersion),
  };
}

function advanceHold(
  input: WeekReviewInput,
  review: QuestReview,
  quest: ProgramQuest,
  current: WeekGoalView,
  next: WeekGoalView | null,
): AdvanceHold | null {
  if (review.outcome !== "advance" || next === null) return null;
  if (
    next.goal !== current.goal ||
    !sameSession(next.session, current.session) ||
    next.frequency !== current.frequency ||
    next.minimalPhase !== current.minimalPhase
  ) {
    return null;
  }
  if (review.sleepLimited) return "sleep_limit";
  const rampClosed =
    !isSleepGoal(quest.goal) &&
    questWeekNumber(input.program, quest, input.week.weekNumber) < RAMP_START_QUEST_WEEK;
  return rampClosed ? "ramp_not_started" : "at_target";
}

/** Date of the day the quest gained in the next week; null when the next week has no new day. */
function newDayOf(
  item: WeekItem,
  nextItem: WeekItem | undefined,
  nextStart: LocalDate | null,
): LocalDate | null {
  if (!nextItem || nextStart === null || nextItem.frequency <= item.frequency) return null;
  const offset = nextItem.days.find((day) => !item.days.includes(day));
  return offset === undefined ? null : addDays(nextStart, offset);
}

/**
 * Rounding toward the start can leave a ramp step with the same goal, and that step raised nothing. A session's
 * step past its target time raises the speed with the same minutes.
 */
function goalRaisedOf(goal: PlanGoal, item: WeekItem, nextItem: WeekItem | undefined): boolean {
  if (nextItem === undefined || nextItem.rampSteps <= item.rampSteps) return false;
  return (
    nextItem.goal !== item.goal ||
    !sameSession(
      weekSession(goal, nextItem.rampSteps, false, null),
      weekSession(goal, item.rampSteps, false, null),
    )
  );
}

/** What each quest's result card shows: the week that ended, the next one and why an advance held. */
export function reviewCards(input: WeekReviewInput, result: WeekReviewResult): ReviewCard[] {
  const state: ProgramState = { program: input.program, weeks: [input.week], quests: input.quests };
  const weekNumber = input.week.weekNumber;

  return result.quests.map((review) => {
    const item = input.week.items.find((candidate) => candidate.questId === review.questId);
    if (!item) throw invalidProgress("quest");
    const quest = programQuestOf(input.quests, review.questId);
    const nextItem = result.nextWeek?.items.find((candidate) => candidate.questId === review.questId);
    const current = goalView(state, item, quest, weekNumber);
    const next = nextItem ? goalView(state, nextItem, quest, weekNumber + 1) : null;

    return {
      questId: review.questId,
      outcome: review.outcome,
      done: review.done,
      scheduled: review.scheduled,
      percent: ratePercent(review.done, review.scheduled),
      goalDisplay: goalDisplay(quest.goal),
      current,
      next,
      advanceHold: advanceHold(input, review, quest, current, next),
      newDay: newDayOf(item, nextItem, result.nextWeek?.startDate ?? null),
      goalRaised: goalRaisedOf(quest.goal, item, nextItem),
      askToChange: review.askToChange,
      swapOptions: review.swapOptions,
    };
  });
}

/** The suggested quest's first week as accepting it would plan it; null without a suggestion. */
export function suggestionStart(input: WeekReviewInput, result: WeekReviewResult): SuggestionStart | null {
  const questId = result.suggestion;
  if (questId === null || result.nextWeek === null) return null;
  const accepted = applyReviewChoices(input, result, {
    acceptSuggestion: true,
    swaps: [],
    pause: [],
    remove: [],
  });
  const item = accepted.nextWeek?.items.find((candidate) => candidate.questId === questId);
  const quest = accepted.addedQuests.find((candidate) => candidate.questId === questId);
  if (!item || !quest) throw invalidProgress("quest");
  const state: ProgramState = { program: input.program, weeks: [], quests: [quest] };
  return {
    questId,
    goalDisplay: goalDisplay(quest.goal),
    start: goalView(state, item, quest, result.nextWeek.weekNumber),
  };
}
