import { router } from "expo-router";
import { useMemo } from "react";
import {
  canAcceptSuggestion,
  type DecisionPrompt,
  decisionPrompts,
  lastWeekNumber,
  ratePercent,
  reviewCards,
  reviewChoicesOf,
  reviewWeek,
  suggestionStart,
  swapOptionsFor,
} from "@/engine/progression";
import type {
  PendingReview,
  QuestDecision,
  QuestId,
  QuestNotes,
  ReviewCard,
  ReviewChoices,
  ShadowChange,
  SuggestionStart,
  WeekReviewResult,
} from "@/engine/types";
import { visibleShadowChanges } from "@/engine/xp";
import type { ErrorCode } from "@/i18n/errors";
import { useReviewSession } from "@/state/review";
import { toErrorCode } from "../app/toErrorCode";

export type ReviewResult =
  | { status: "missing" }
  | {
      status: "error";
      errorCode: ErrorCode;
      /** Leaves for Today; Today stops sending the person back to this review in this session. */
      goToday(): void;
    }
  | {
      status: "ready";
      pending: PendingReview;
      result: WeekReviewResult;
      cards: readonly ReviewCard[];
      choices: ReviewChoices;
      /** Quests the person is asked about, live with the ratings. */
      prompts: readonly DecisionPrompt[];
      /** Weeks in the program, for "week N of M". */
      totalWeeks: number;
      notes: Readonly<Partial<Record<QuestId, QuestNotes>>>;
      /** Whole-week percent; null when nothing was scheduled. */
      totalPercent: number | null;
      /** Week bonus earned by the reviewed week; 0 under the bonus band. */
      weekXp: number;
      graduationXp(questId: QuestId): number;
      /** The decision in force for a quest; `keep` when none applies. */
      decisionOf(questId: QuestId): QuestDecision;
      swapOptions(questId: QuestId): readonly QuestId[];
      /** The vice shadow's stage change in the week; null without one or when the quest graduates. */
      shadowChange(questId: QuestId): ShadowChange | null;
      suggestionAvailable: boolean;
      /** First week of the suggested quest if accepted; null without a suggestion. */
      suggestionStart: SuggestionStart | null;
      setNote(questId: QuestId, field: keyof QuestNotes, value: number): void;
      decide(questId: QuestId, decision: QuestDecision): void;
      setAcceptSuggestion(value: boolean): void;
    };

function decisionIn(choices: ReviewChoices, questId: QuestId): QuestDecision {
  const swap = choices.swaps.find((candidate) => candidate.from === questId);
  if (swap) return { kind: "swap", to: swap.to };
  if (choices.pause.includes(questId)) return { kind: "pause" };
  if (choices.remove.includes(questId)) return { kind: "remove" };
  return { kind: "keep" };
}

/** The review recomputed from the ratings and decisions of the session; nothing is saved here. */
export function useReviewResult(): ReviewResult {
  const loaded = useReviewSession((session) => session.loaded);
  const notes = useReviewSession((session) => session.notes);
  const decisions = useReviewSession((session) => session.decisions);
  const acceptSuggestion = useReviewSession((session) => session.acceptSuggestion);
  const setNote = useReviewSession((session) => session.setNote);
  const decide = useReviewSession((session) => session.decide);
  const setAcceptSuggestion = useReviewSession((session) => session.setAcceptSuggestion);
  const defer = useReviewSession((session) => session.defer);

  return useMemo((): ReviewResult => {
    if (!loaded) return { status: "missing" };
    try {
      const input = { ...loaded.input, notes };
      const result = reviewWeek(input);
      const choices = reviewChoicesOf(result, acceptSuggestion, decisions);
      const shadows = visibleShadowChanges(loaded.shadowChanges, result);
      const xpOf = (kind: "week" | "graduation", questId: QuestId | null) =>
        result.xp
          .filter((entry) => entry.kind === kind && entry.questId === questId)
          .reduce((sum, entry) => sum + entry.amount, 0);
      return {
        status: "ready",
        pending: loaded.pending,
        result,
        cards: reviewCards(input, result),
        choices,
        prompts: decisionPrompts(result),
        totalWeeks: lastWeekNumber(loaded.input.program),
        notes,
        totalPercent: ratePercent(result.done, result.scheduled),
        weekXp: xpOf("week", null),
        graduationXp: (questId) => xpOf("graduation", questId),
        decisionOf: (questId) => decisionIn(choices, questId),
        swapOptions: (questId) => swapOptionsFor(result, choices, questId),
        shadowChange: (questId) => shadows.find((change) => change.questId === questId) ?? null,
        suggestionAvailable: canAcceptSuggestion(result, choices),
        suggestionStart: suggestionStart(input, result),
        setNote,
        decide,
        setAcceptSuggestion,
      };
    } catch (error) {
      const weekNumber = loaded.pending.weekNumber;
      return {
        status: "error",
        errorCode: toErrorCode(error),
        goToday: () => {
          defer({ weekNumber, anyDay: true });
          router.replace("/today");
        },
      };
    }
  }, [loaded, notes, decisions, acceptSuggestion, setNote, decide, setAcceptSuggestion, defer]);
}
