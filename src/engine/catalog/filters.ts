import type { Equipment, Modality, Restriction } from "../questionnaire/options";
import type { Quest } from "../types";
import { QUEST_CATALOG } from "./quests";

export interface QuestConstraints {
  restrictions: readonly Restriction[];
  equipment: readonly Equipment[];
  /** B7 answers; required so a caller cannot leave out the modality filter by accident. */
  modalities: readonly Modality[];
}

export function isQuestAllowed(quest: Quest, constraints: QuestConstraints): boolean {
  const blocked = quest.filters.excludeIf.some((restriction) =>
    constraints.restrictions.includes(restriction),
  );
  const equipped = quest.filters.requiresEquipment.every((item) => constraints.equipment.includes(item));
  const wanted = quest.filters.requiresAnyModality;
  const preferred =
    wanted === undefined || wanted.some((modality) => constraints.modalities.includes(modality));
  return !blocked && equipped && preferred;
}

export function availableQuests(
  constraints: QuestConstraints,
  catalog: readonly Quest[] = QUEST_CATALOG,
): readonly Quest[] {
  return catalog.filter((quest) => isQuestAllowed(quest, constraints));
}
