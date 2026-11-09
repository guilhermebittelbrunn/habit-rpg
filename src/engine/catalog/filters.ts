import type { Equipment, Restriction } from "../questionnaire/options";
import type { Quest } from "../types";
import { QUEST_CATALOG } from "./quests";

export interface QuestConstraints {
  restrictions: readonly Restriction[];
  equipment: readonly Equipment[];
}

export function isQuestAllowed(quest: Quest, constraints: QuestConstraints): boolean {
  const blocked = quest.filters.excludeIf.some((restriction) =>
    constraints.restrictions.includes(restriction),
  );
  const equipped = quest.filters.requiresEquipment.every((item) => constraints.equipment.includes(item));
  return !blocked && equipped;
}

export function availableQuests(
  constraints: QuestConstraints,
  catalog: readonly Quest[] = QUEST_CATALOG,
): readonly Quest[] {
  return catalog.filter((quest) => isQuestAllowed(quest, constraints));
}
