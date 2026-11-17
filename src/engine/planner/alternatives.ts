import { PLAN_ALTERNATIVES, STEP_RESTRICTED_QUESTS } from "../constants";
import type { QuestId, QuestSelection } from "../types";
import {
  areaPillarsOf,
  coveredAttributes,
  eligibleQuests,
  type PlannerInput,
  questById,
  validatePlannerInput,
} from "./context";
import { scoreQuest } from "./score";

/** Step 8: up to two swaps from the same pillar, scored as if the replaced quest were not in the plan. */
export function questAlternatives(
  input: PlannerInput,
  selection: readonly QuestSelection[],
  questId: QuestId,
): readonly QuestId[] {
  validatePlannerInput(input);
  const replaced = questById(questId);
  const rest = selection.filter((item) => item.questId !== questId).map((item) => item.questId);
  const context = {
    profile: input.profile,
    areaPillars: areaPillarsOf(input.signals),
    covered: coveredAttributes(rest),
    modalities: input.signals.modalities,
  };

  return eligibleQuests(input)
    .filter(
      (quest) =>
        quest.pillar === replaced.pillar &&
        quest.id !== questId &&
        !rest.includes(quest.id) &&
        !STEP_RESTRICTED_QUESTS.includes(quest.id),
    )
    .map((quest, catalogOrder) => ({ id: quest.id, score: scoreQuest(quest, context), catalogOrder }))
    .sort((a, b) => b.score - a.score || a.catalogOrder - b.catalogOrder)
    .slice(0, PLAN_ALTERNATIVES)
    .map((candidate) => candidate.id);
}
