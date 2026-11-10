import { DEFAULT_OBSTACLE_CUE } from "../constants";
import type { ObstaclePlan, QuestId, QuestionnaireSignals } from "../types";
import { questById } from "./context";

/**
 * Second if-then plan of a quest. Abstinence quests answer the relapse trigger (D2) with its substitute; the
 * others answer the health obstacle (B3), else the relapse trigger, else lack of time, with the minimal version.
 */
export function obstaclePlan(questId: QuestId, signals: QuestionnaireSignals): ObstaclePlan {
  const quest = questById(questId);
  if (quest.substitute && signals.relapseTrigger !== null) {
    return { cue: signals.relapseTrigger, substitute: quest.substitute[signals.relapseTrigger] };
  }
  return { cue: signals.obstacle ?? signals.relapseTrigger ?? DEFAULT_OBSTACLE_CUE, substitute: null };
}
