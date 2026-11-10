import type { FormedHabit, ProgramQuest } from "../types";

/** Graduated quests by graduation date; the sort is stable, so ties keep the plan order. */
export function formedHabits(quests: readonly ProgramQuest[]): FormedHabit[] {
  return quests
    .flatMap((quest) =>
      quest.status === "graduated" && quest.statusSince !== null
        ? [{ questId: quest.questId, graduatedOn: quest.statusSince }]
        : [],
    )
    .sort((a, b) => (a.graduatedOn < b.graduatedOn ? -1 : a.graduatedOn > b.graduatedOn ? 1 : 0));
}
