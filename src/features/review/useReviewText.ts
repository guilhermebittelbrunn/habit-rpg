import { useTranslation } from "react-i18next";
import {
  ADVANCE_MIN_RATE,
  ASK_MAX_RATE,
  ASK_WEEKS,
  RAMP_START_QUEST_WEEK,
  SLEEP_RAMP_MIN_HOURS,
  SUGGEST_MIN_RATE,
  SUGGEST_WEEKS,
  SWAP_WEEKS,
} from "@/engine/constants";
import { ratePercent } from "@/engine/progression";
import type {
  GoalDisplay,
  LocalDate,
  QuestId,
  ReviewCard,
  SuggestionStart,
  WeekGoalView,
} from "@/engine/types";
import { usePlanText } from "../onboarding/usePlanText";
import { useGoalText } from "../today/useGoalText";

const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

function calendarDate(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function percentOf(rate: number): number {
  return Math.round(rate * 100);
}

export interface ReviewText {
  questName(questId: QuestId): string;
  range(from: LocalDate, to: LocalDate): string;
  /** "4 of 5 done (80%)" or "Nothing scheduled this week". */
  rate(done: number, scheduled: number): string;
  outcome(card: ReviewCard): string;
  /** Goal and frequency of a week, as "Now: …" or "Next week: …". */
  now(card: ReviewCard): string;
  next(card: ReviewCard): string | null;
  hold(card: ReviewCard): string | null;
  /** What the suggested quest asks in its first week: the minimal version only when it has one. */
  suggestionStart(start: SuggestionStart): string;
  askTitle(): string;
  swapTitle(): string;
  /** Why a new quest is suggested: a graduation opened a slot, or two weeks above the band. */
  suggestionReason(afterGraduation: boolean): string;
  /** "Below 80%: no week bonus." */
  noWeekXp(): string;
}

export function useReviewText(): ReviewText {
  const { t } = useTranslation();
  const planText = usePlanText();
  const goalText = useGoalText();

  function weekGoal(questId: QuestId, display: GoalDisplay, view: WeekGoalView): string {
    const frequency = t("review.result.frequency", { count: view.frequency });
    const goal = view.minimalPhase
      ? t("review.result.minimal", { minimal: t(`quests.${questId}.minimal`) })
      : view.goal === null
        ? null
        : goalText(display, view.goal);
    return goal === null ? frequency : t("review.result.goalWithFrequency", { goal, frequency });
  }

  return {
    questName: planText.questName,
    range: (from, to) =>
      t("review.range", {
        from: calendarDate(from),
        to: calendarDate(to),
        formatParams: { from: DATE_FORMAT, to: DATE_FORMAT },
      }),
    rate: (done, scheduled) => {
      const percent = ratePercent(done, scheduled);
      return percent === null ? t("review.rateNone") : t("review.rate", { done, scheduled, percent });
    },
    outcome: (card) => t(`review.outcomes.${card.outcome}`),
    now: (card) => t("review.result.now", { goal: weekGoal(card.questId, card.goalDisplay, card.current) }),
    next: (card) =>
      card.next
        ? t("review.result.next", { goal: weekGoal(card.questId, card.goalDisplay, card.next) })
        : null,
    hold: (card) => {
      switch (card.advanceHold) {
        case null:
          return null;
        case "ramp_not_started":
          return t("review.holds.ramp_not_started", { week: RAMP_START_QUEST_WEEK });
        case "sleep_limit":
          return t("review.holds.sleep_limit", { hours: SLEEP_RAMP_MIN_HOURS });
        case "at_target":
          return t("review.holds.at_target");
      }
    },
    suggestionStart: (start) =>
      t("review.suggestion.starts", { goal: weekGoal(start.questId, start.goalDisplay, start.start) }),
    askTitle: () => t("review.ask.title", { percent: percentOf(ASK_MAX_RATE), weeks: ASK_WEEKS }),
    swapTitle: () => t("review.swap.title", { weeks: SWAP_WEEKS }),
    suggestionReason: (afterGraduation) =>
      afterGraduation
        ? t("review.suggestion.reasonGraduation")
        : t("review.suggestion.reasonStreak", { percent: percentOf(SUGGEST_MIN_RATE), weeks: SUGGEST_WEEKS }),
    noWeekXp: () => t("review.result.noWeekXp", { percent: percentOf(ADVANCE_MIN_RATE) }),
  };
}
