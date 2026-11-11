import type {
  QuestDecision,
  QuestId,
  QuestReview,
  QuestSwap,
  ReviewChoices,
  WeekReviewResult,
} from "../types";

export type ReviewDecisions = Readonly<Partial<Record<QuestId, QuestDecision>>>;

/** Why the review asks the person to decide about a quest. */
export type DecisionReason = "low_rate" | "low_liking";

export interface DecisionPrompt {
  questId: QuestId;
  reason: DecisionReason;
}

/**
 * Quests the review asks about, in plan order: below the rate band for two weeks (pause, swap or remove), or a
 * low liking for two weeks with an alternative to swap to. A quest under both counts once, for its rate.
 */
export function decisionPrompts(result: Pick<WeekReviewResult, "quests">): DecisionPrompt[] {
  return result.quests.flatMap((review): DecisionPrompt[] => {
    if (review.askToChange) return [{ questId: review.questId, reason: "low_rate" }];
    if (review.swapOptions.length > 0) return [{ questId: review.questId, reason: "low_liking" }];
    return [];
  });
}

function reviewOf(result: WeekReviewResult, questId: QuestId): QuestReview | undefined {
  return result.quests.find((review) => review.questId === questId);
}

/** Quests already claimed by the accepted suggestion or by a swap. */
export function takenQuestIds(result: WeekReviewResult, choices: ReviewChoices): ReadonlySet<QuestId> {
  const taken = new Set<QuestId>(choices.swaps.map((swap) => swap.to));
  if (choices.acceptSuggestion && result.suggestion !== null) taken.add(result.suggestion);
  return taken;
}

/** Swap options of a quest, without the ones another choice already took (its own pick stays). */
export function swapOptionsFor(
  result: WeekReviewResult,
  choices: ReviewChoices,
  questId: QuestId,
): readonly QuestId[] {
  const options = reviewOf(result, questId)?.swapOptions ?? [];
  const own = choices.swaps.find((swap) => swap.from === questId)?.to;
  const taken = takenQuestIds(result, choices);
  return options.filter((option) => option === own || !taken.has(option));
}

export function canAcceptSuggestion(result: WeekReviewResult, choices: ReviewChoices): boolean {
  const { suggestion } = result;
  return suggestion !== null && !choices.swaps.some((swap) => swap.to === suggestion);
}

/**
 * The person's decisions as `applyReviewChoices` takes them, in plan order. Ratings can change after a
 * decision was made, so a decision the result no longer offers is dropped instead of reaching the engine as
 * invalid; of two swaps to the same quest, the one earlier in the plan stays.
 */
export function reviewChoicesOf(
  result: WeekReviewResult,
  acceptSuggestion: boolean,
  decisions: ReviewDecisions,
): ReviewChoices {
  const swaps: QuestSwap[] = [];
  const pause: QuestId[] = [];
  const remove: QuestId[] = [];
  const claimed = new Set<QuestId>();

  for (const review of result.quests) {
    const { questId } = review;
    const decision = decisions[questId];
    if (!decision) continue;
    if (decision.kind === "swap") {
      if (!review.swapOptions.includes(decision.to) || claimed.has(decision.to)) continue;
      claimed.add(decision.to);
      swaps.push({ from: questId, to: decision.to });
    } else if (decision.kind === "pause" && review.askToChange) {
      pause.push(questId);
    } else if (decision.kind === "remove" && review.askToChange) {
      remove.push(questId);
    }
  }

  const choices: ReviewChoices = { acceptSuggestion: false, swaps, pause, remove };
  return { ...choices, acceptSuggestion: acceptSuggestion && canAcceptSuggestion(result, choices) };
}
