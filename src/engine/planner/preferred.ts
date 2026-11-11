import {
  PREFERRED_QUESTS_BY_HEALTH_GOAL,
  PREFERRED_QUESTS_BY_MIND_ISSUE,
  PREFERRED_QUESTS_BY_PURPOSE_FOCUS,
  PREFERRED_QUESTS_BY_WORK_FOCUS,
} from "../constants";
import type { Quest, QuestId, QuestionnaireSignals } from "../types";

/**
 * The quest each area answer points to, in answer order: the first eligible candidate not taken by an earlier
 * answer. An answer whose candidates are all ineligible or taken points to none.
 */
export function preferredQuests(
  signals: QuestionnaireSignals,
  eligible: readonly Quest[],
): readonly QuestId[] {
  const candidateLists = [
    ...signals.healthGoals.map((goal) => PREFERRED_QUESTS_BY_HEALTH_GOAL[goal]),
    ...signals.mindIssues.map((issue) => PREFERRED_QUESTS_BY_MIND_ISSUE[issue]),
    ...signals.workFocuses.map((focus) => PREFERRED_QUESTS_BY_WORK_FOCUS[focus]),
    ...signals.purposeFocuses.map((focus) => PREFERRED_QUESTS_BY_PURPOSE_FOCUS[focus]),
  ];
  const preferred: QuestId[] = [];
  for (const candidates of candidateLists) {
    const pick = candidates.find(
      (id) => eligible.some((quest) => quest.id === id) && !preferred.includes(id),
    );
    if (pick) preferred.push(pick);
  }
  return preferred;
}
