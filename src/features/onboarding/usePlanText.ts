import { useTranslation } from "react-i18next";
import { formatClock } from "@/engine/calendar";
import type { Anchor } from "@/engine/questionnaire";
import type { ObstaclePlan, PlannedQuest, QuestId } from "@/engine/types";

export interface PlanText {
  questName(questId: QuestId): string;
  anchorLabel(anchor: Anchor): string;
  /** "After <anchor>, I will <action>." */
  ifThenSentence(quest: PlannedQuest): string;
  /** "If <cue>, then <response>." */
  obstacleSentence(questId: QuestId, obstacle: ObstaclePlan): string;
}

export function usePlanText(): PlanText {
  const { t } = useTranslation();

  function action(quest: PlannedQuest): string {
    const { goal } = quest;
    if (goal.kind === "wake_time") return t("quests.wake_on_time.action", { time: formatClock(goal.start) });
    if (goal.kind === "bedtime") return t("quests.in_bed_on_time.action", { time: formatClock(goal.start) });
    return t(`quests.${quest.questId}.action`);
  }

  return {
    questName: (questId) => t(`quests.${questId}.name`),
    anchorLabel: (anchor) => t(`ifThen.anchors.${anchor}`),
    ifThenSentence: (quest) =>
      t("ifThen.sentence", { anchor: t(`ifThen.anchors.${quest.anchor}`), action: action(quest) }),
    obstacleSentence: (questId, obstacle) =>
      t("ifThen.obstacle.sentence", {
        cue: t(`ifThen.obstacle.cues.${obstacle.cue}`),
        response: obstacle.substitute
          ? t("ifThen.obstacle.substitute", { substitute: t(`substitutes.${obstacle.substitute}`) })
          : t("ifThen.obstacle.minimal", { minimal: t(`quests.${questId}.minimal`) }),
      }),
  };
}
