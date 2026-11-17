import { MIN_PLAN_QUESTS } from "../constants";
import { EngineError } from "../errors";
import { ANCHORS, type Anchor } from "../questionnaire/options";
import type { CurrentDaysQuestion, Plan, QuestId, QuestionnaireSignals, QuestSelection } from "../types";
import { questAlternatives } from "./alternatives";
import { isValidCurrentDays, type PlannerInput, questById } from "./context";
import { weekFrequency } from "./goals";
import { availableDays, startDayLimit } from "./schedule";
import { dropEnvironmentWithoutVice } from "./select";
import { asksCurrentDays, currentTrainingDays, suggestedCurrentDays } from "./training";

function invalidSelection(): EngineError {
  return new EngineError("INVALID_PLAN_INPUT", { field: "selection" });
}

function hasQuest(selection: readonly QuestSelection[], questId: QuestId): boolean {
  return selection.some((item) => item.questId === questId);
}

/** Step 8 swap: the new quest takes the old one's place and step, with no score and no chosen anchor. */
export function swapQuest(
  input: PlannerInput,
  selection: readonly QuestSelection[],
  from: QuestId,
  to: QuestId,
): QuestSelection[] {
  if (!hasQuest(selection, from) || !questAlternatives(input, selection, from).includes(to)) {
    throw invalidSelection();
  }
  return selection.map((item) =>
    item.questId === from ? { questId: to, step: item.step, score: null } : item,
  );
}

function withoutQuest(selection: readonly QuestSelection[], questId: QuestId): QuestSelection[] {
  const next = selection.filter((item) => item.questId !== questId);
  dropEnvironmentWithoutVice(next);
  return next;
}

/** False when the removal would leave the plan under the minimum, counting the environment quest that leaves with the last vice. */
export function canRemoveQuest(selection: readonly QuestSelection[], questId: QuestId): boolean {
  return hasQuest(selection, questId) && withoutQuest(selection, questId).length >= MIN_PLAN_QUESTS;
}

export function removeQuest(selection: readonly QuestSelection[], questId: QuestId): QuestSelection[] {
  if (!canRemoveQuest(selection, questId)) throw invalidSelection();
  return withoutQuest(selection, questId);
}

/** The anchors the person can pick for a quest: only the moments marked in S11, in the order of the day. */
export function anchorOptions(signals: QuestionnaireSignals): readonly Anchor[] {
  return ANCHORS.filter((anchor) => signals.anchors.includes(anchor));
}

export function setQuestAnchor(
  signals: QuestionnaireSignals,
  selection: readonly QuestSelection[],
  questId: QuestId,
  anchor: Anchor,
): QuestSelection[] {
  if (!signals.anchors.includes(anchor) || !hasQuest(selection, questId)) throw invalidSelection();
  return selection.map((item) => (item.questId === questId ? { ...item, anchor } : item));
}

/** The question for one planned quest; null when no answer could change its week-1 frequency. */
export function currentDaysQuestion(
  input: PlannerInput,
  plan: Plan,
  selection: readonly QuestSelection[],
  questId: QuestId,
): CurrentDaysQuestion | null {
  const quest = questById(questId);
  if (!asksCurrentDays(quest)) return null;
  const weekdays = input.signals.availableWeekdays;
  const limit = startDayLimit(quest, availableDays(quest, plan.startDate, weekdays), weekdays);
  const max = Math.min(quest.frequency.target, limit);
  const byDoseAlone = weekFrequency(quest, plan.doseLevel, limit, 0, 0);
  if (max <= byDoseAlone) return null;
  const answered = selection.find((item) => item.questId === questId)?.currentDays;
  const value = answered ?? suggestedCurrentDays(quest, currentTrainingDays(input));
  return { value: Math.min(value, max), max };
}

export function setQuestCurrentDays(
  selection: readonly QuestSelection[],
  questId: QuestId,
  days: number,
): QuestSelection[] {
  if (!hasQuest(selection, questId) || !isValidCurrentDays(questById(questId), days))
    throw invalidSelection();
  return selection.map((item) => (item.questId === questId ? { ...item, currentDays: days } : item));
}
