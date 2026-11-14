import type { Anchor } from "@/engine/questionnaire";
import type { CurrentDaysQuestion, PlannedQuest, QuestId } from "@/engine/types";

export interface QuestInEffect {
  planned: Pick<PlannedQuest, "questId" | "anchor">;
  currentDays: CurrentDaysQuestion | null;
}

function questOf(quests: readonly QuestInEffect[], questId: QuestId): QuestInEffect | undefined {
  return quests.find((quest) => quest.planned.questId === questId);
}

/** The anchor the quest already follows, chosen or the default one. */
export function isAnchorInEffect(
  quests: readonly QuestInEffect[],
  questId: QuestId,
  anchor: Anchor,
): boolean {
  return questOf(quests, questId)?.planned.anchor === anchor;
}

/** The days a week already in effect for the quest, answered or suggested. */
export function isCurrentDaysInEffect(
  quests: readonly QuestInEffect[],
  questId: QuestId,
  days: number,
): boolean {
  return questOf(quests, questId)?.currentDays?.value === days;
}
