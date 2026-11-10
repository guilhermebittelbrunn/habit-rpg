import { useTranslation } from "react-i18next";
import { formatClock } from "@/engine/calendar";
import type { Anchor } from "@/engine/questionnaire";
import type { ClockMinutes, ObstaclePlan, PlannedQuest, QuestId } from "@/engine/types";

export interface PlanText {
  questName(questId: QuestId): string;
  anchorLabel(anchor: Anchor): string;
  /** "After <anchor>, I will <action>." */
  ifThenSentence(quest: PlannedQuest): string;
  /** Same sentence for any quest and anchor; `clock` is the time of the sleep quests, null for the others. */
  anchorSentence(questId: QuestId, anchor: Anchor, clock: ClockMinutes | null): string;
  /** "If <cue>, then <response>." */
  obstacleSentence(questId: QuestId, obstacle: ObstaclePlan): string;
}

export function usePlanText(): PlanText {
  const { t } = useTranslation();

  function action(questId: QuestId, clock: ClockMinutes | null): string {
    if (clock !== null && questId === "wake_on_time") {
      return t("quests.wake_on_time.action", { time: formatClock(clock) });
    }
    if (clock !== null && questId === "in_bed_on_time") {
      return t("quests.in_bed_on_time.action", { time: formatClock(clock) });
    }
    return t(`quests.${questId}.action`);
  }

  function anchorSentence(questId: QuestId, anchor: Anchor, clock: ClockMinutes | null): string {
    return t("ifThen.sentence", { anchor: t(`ifThen.anchors.${anchor}`), action: action(questId, clock) });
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
  };
}
