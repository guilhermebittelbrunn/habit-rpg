import { useTranslation } from "react-i18next";
import {
  ADVANCE_MIN_RATE,
  ASK_MAX_RATE,
  ASK_WEEKS,
  RAMP_START_QUEST_WEEK,
  SLEEP_RAMP_MIN_HOURS,
  SUGGEST_MIN_RATE,
  SUGGEST_WEEKS,
  SWAP_MAX_LIKING,
  SWAP_WEEKS,
} from "@/engine/constants";
import { type DecisionPrompt, type DecisionReason, ratePercent } from "@/engine/progression";
import type {
  GoalDisplay,
  LocalDate,
  QuestDecision,
  QuestId,
  ReviewCard,
  SuggestionStart,
  WeekGoalView,
} from "@/engine/types";
import { usePlanText } from "../onboarding/usePlanText";
import { useGoalText } from "../today/useGoalText";

const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const WEEKDAY_FORMAT: Intl.DateTimeFormatOptions = { weekday: "long" };

function calendarDate(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function percentOf(rate: number): number {
  return Math.round(rate * 100);
}

const ASK_LIMITS = { percent: percentOf(ASK_MAX_RATE), weeks: ASK_WEEKS };
const SWAP_LIMITS = { max: SWAP_MAX_LIKING, weeks: SWAP_WEEKS };

export interface ReviewText {
  questName(questId: QuestId): string;
  range(from: LocalDate, to: LocalDate): string;
  /** "4 of 5 · 80%" or "Nothing scheduled this week". */
  rate(done: number, scheduled: number): string;
  /** "86%", or a dash when nothing was scheduled. */
  percentValue(percent: number | null): string;
  /** "+100", or a dash without a bonus. */
  bonusValue(xp: number): string;
  outcome(card: ReviewCard): string;
  /** Goal and frequency of a week, as "Now: …" or "Next week: …". */
  now(card: ReviewCard): string;
  next(card: ReviewCard): string | null;
  hold(card: ReviewCard): string | null;
  /** What went up for next week: the new day, the new goal or both; null when nothing did. */
  raised(card: ReviewCard): string | null;
  /** What the suggested quest asks in its first week: the minimal version only when it has one. */
  suggestionStart(start: SuggestionStart): string;
  /** Why the review asks about a quest, in one sentence naming it. */
  decisionLine(prompt: DecisionPrompt): string;
  decisionEyebrow(reason: DecisionReason): string;
  decisionBody(reason: DecisionReason): string;
  /** "Pause", "Swap for X", "Remove from the plan" or "Keep as is". */
  choice(decision: QuestDecision): string;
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
    const session = view.session === null ? null : goalText(display, view.session.minutes, view.session);
    const minimal = () =>
      session === null
        ? t("review.result.minimal", { minimal: t(`quests.${questId}.minimal`) })
        : t("review.result.minimalSession", { session });
    const goal = view.minimalPhase
      ? minimal()
      : (session ?? (view.goal === null ? null : goalText(display, view.goal)));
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
      return percent === null ? t("review.rateNone") : t("review.card.rate", { done, scheduled, percent });
    },
    percentValue: (percent) =>
      percent === null ? t("review.week.noValue") : t("review.week.percent", { percent }),
    bonusValue: (xp) => (xp > 0 ? t("review.week.bonusValue", { xp }) : t("review.week.noValue")),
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
    raised: (card) => {
      const weekday = card.newDay
        ? t("review.raised.weekday", {
            date: calendarDate(card.newDay),
            formatParams: { date: WEEKDAY_FORMAT },
          })
        : null;
      if (weekday && card.goalRaised) return t("review.raised.both", { weekday });
      if (weekday) return t("review.raised.day", { weekday });
      return card.goalRaised ? t("review.raised.goal") : null;
    },
    suggestionStart: (start) =>
      t("review.suggestion.starts", { goal: weekGoal(start.questId, start.goalDisplay, start.start) }),
    decisionLine: ({ questId, reason }) => {
      const quest = planText.questName(questId);
      return reason === "low_rate"
        ? t("review.decisions.low_rate", { quest, ...ASK_LIMITS })
        : t("review.decisions.low_liking", { quest, ...SWAP_LIMITS });
    },
    decisionEyebrow: (reason) =>
      reason === "low_rate"
        ? t("review.decisionSheet.eyebrow.low_rate", ASK_LIMITS)
        : t("review.decisionSheet.eyebrow.low_liking", SWAP_LIMITS),
    decisionBody: (reason) => t(`review.decisionSheet.body.${reason}`),
    choice: (decision) => {
      switch (decision.kind) {
        case "keep":
          return t("review.decisionSheet.keep");
        case "pause":
          return t("review.decisionSheet.pause");
        case "remove":
          return t("review.decisionSheet.remove");
        case "swap":
          return t("review.swap.to", { quest: planText.questName(decision.to) });
      }
    },
    suggestionReason: (afterGraduation) =>
      afterGraduation
        ? t("review.suggestion.reasonGraduation")
        : t("review.suggestion.reasonStreak", { percent: percentOf(SUGGEST_MIN_RATE), weeks: SUGGEST_WEEKS }),
    noWeekXp: () => t("review.result.noWeekXp", { percent: percentOf(ADVANCE_MIN_RATE) }),
  };
}
