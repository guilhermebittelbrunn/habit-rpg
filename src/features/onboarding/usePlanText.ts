import { useTranslation } from "react-i18next";
import { DAYS_PER_WEEK } from "@/engine/constants";
import type { Anchor } from "@/engine/questionnaire";
import type { ClockMinutes, CurrentDaysQuestion, ObstaclePlan, PlannedQuest, QuestId } from "@/engine/types";
import { questAction } from "./questAction";

export interface PlanText {
  questName(questId: QuestId): string;
  anchorLabel(anchor: Anchor): string;
  /** "After <anchor>, I will <action>." */
  ifThenSentence(quest: PlannedQuest): string;
  /** Same sentence for any quest and anchor; `clock` is the time of the sleep quests, null for the others. */
  anchorSentence(questId: QuestId, anchor: Anchor, clock: ClockMinutes | null): string;
  /** "If <cue>, then <response>." */
  obstacleSentence(questId: QuestId, obstacle: ObstaclePlan): string;
  /** "Already doing it: <days>", the answer shown on the button that opens the question. */
  currentDaysAnswer(question: CurrentDaysQuestion): string;
  currentDaysOption(days: number, max: number): string;
  currentDaysOptionA11y(questId: QuestId, days: number, max: number): string;
}

/** The top option also stands for every day above it, unless it is already the whole week. */
function meansOrMore(days: number, max: number): boolean {
  return days === max && max < DAYS_PER_WEEK;
}

export function usePlanText(): PlanText {
  const { t } = useTranslation();

  function anchorSentence(questId: QuestId, anchor: Anchor, clock: ClockMinutes | null): string {
    return t("ifThen.sentence", {
      anchor: t(`ifThen.anchors.${anchor}`),
      action: questAction(t, questId, clock),
    });
  }

  function sleepClock(quest: PlannedQuest): ClockMinutes | null {
    const { goal } = quest;
    return goal.kind === "wake_time" || goal.kind === "bedtime" ? goal.start : null;
  }

  return {
    questName: (questId) => t(`quests.${questId}.name`),
    anchorLabel: (anchor) => t(`ifThen.anchors.${anchor}`),
    ifThenSentence: (quest) => anchorSentence(quest.questId, quest.anchor, sleepClock(quest)),
    anchorSentence,
    obstacleSentence: (questId, obstacle) =>
      t("ifThen.obstacle.sentence", {
        cue: t(`ifThen.obstacle.cues.${obstacle.cue}`),
        response: obstacle.substitute
          ? t("ifThen.obstacle.substitute", { substitute: t(`substitutes.${obstacle.substitute}`) })
          : t("ifThen.obstacle.minimal", { minimal: t(`quests.${questId}.minimal`) }),
      }),
    currentDaysAnswer: ({ value, max }) =>
      meansOrMore(value, max)
        ? t("ifThen.currentDays.buttonAtLeast", { days: value })
        : t("ifThen.currentDays.button", { count: value }),
    currentDaysOption: (days, max) =>
      meansOrMore(days, max)
        ? t("ifThen.currentDays.optionAtLeast", { days })
        : t("ifThen.currentDays.option", { days }),
    currentDaysOptionA11y: (questId, days, max) => {
      const quest = t(`quests.${questId}.name`);
      return meansOrMore(days, max)
        ? t("ifThen.currentDays.optionAtLeastA11y", { quest, days })
        : t("ifThen.currentDays.optionA11y", { quest, count: days });
    },
  };
}
