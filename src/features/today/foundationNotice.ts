import type { DayBoard } from "@/engine/types";

export type FoundationBody = "minimal" | "noMinimal";

/**
 * The foundation notice speaks of the minimal version unless the day has quests and none is in its minimal
 * weeks, as on Day 1 of a later cycle, where the quests that carried over already ask for the full goal.
 */
export function foundationBody(board: DayBoard): FoundationBody {
  const quests = [...board.todo, ...board.done, ...board.skipped].flatMap((group) => group.quests);
  return quests.length > 0 && !quests.some((quest) => quest.minimalPhase) ? "noMinimal" : "minimal";
}
