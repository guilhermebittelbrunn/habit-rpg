import type { FormedHabit, ProgramQuest, QuestId } from "../types";

function byGraduation(a: FormedHabit, b: FormedHabit): number {
  return a.graduatedOn < b.graduatedOn ? -1 : a.graduatedOn > b.graduatedOn ? 1 : 0;
}

/**
 * Graduated quests by graduation date, one per quest: a quest that graduated in more than one program keeps its
 * latest graduation. The sort is stable, so ties keep the input order.
 */
export function formedHabits(quests: readonly ProgramQuest[]): FormedHabit[] {
  const latest = new Map<QuestId, FormedHabit>();
  for (const quest of quests) {
    if (quest.status !== "graduated" || quest.statusSince === null) continue;
    const known = latest.get(quest.questId);
    if (!known || quest.statusSince > known.graduatedOn)
      latest.set(quest.questId, { questId: quest.questId, graduatedOn: quest.statusSince });
  }
  return [...latest.values()].sort(byGraduation);
}
