import { isLocalDate, parseClock } from "../calendar";
import { availableQuests, isQuestAllowed, QUEST_CATALOG } from "../catalog";
import { BEDTIME_QUEST, MIN_PLAN_QUESTS, PILLAR_BY_AREA, STEPS_QUEST, WAKE_QUEST } from "../constants";
import { EngineError } from "../errors";
import type {
  Attribute,
  HealthBaselineInput,
  HealthDataSource,
  LocalDate,
  Pillar,
  Profile,
  Quest,
  QuestId,
  QuestionnaireSignals,
  QuestSelection,
} from "../types";

export interface PlannerInput {
  signals: QuestionnaireSignals;
  profile: Profile;
  /** null when the health read did not happen (permission denied, no device data). */
  baseline: HealthBaselineInput | null;
  /** Source of `baseline`; null when there was no health reading. */
  healthSource: HealthDataSource | null;
  /** `HH:mm` median of the last 14 days; null without sleep data. */
  medianWakeTime: string | null;
  /** Day 1 of the program, already converted to the device's local calendar. */
  startDate: LocalDate;
}

function invalidSelection(): EngineError {
  return new EngineError("INVALID_PLAN_INPUT", { field: "selection" });
}

export function questById(id: QuestId): Quest {
  const quest = QUEST_CATALOG.find((candidate) => candidate.id === id);
  if (!quest) throw invalidSelection();
  return quest;
}

function hasStepsBaseline(input: PlannerInput): boolean {
  return (input.baseline?.avgDailySteps ?? null) !== null;
}

/** Quests the person can do: restriction and equipment filters, and `steps` only with a steps baseline. */
export function eligibleQuests(input: PlannerInput): readonly Quest[] {
  return availableQuests(input.signals).filter(
    (quest) => quest.id !== STEPS_QUEST || hasStepsBaseline(input),
  );
}

export function areaPillarsOf(signals: QuestionnaireSignals): ReadonlySet<Pillar> {
  return new Set(signals.areas.map(({ area }) => PILLAR_BY_AREA[area]));
}

export function coveredAttributes(questIds: readonly QuestId[]): ReadonlySet<Attribute> {
  return new Set(questIds.flatMap((id) => questById(id).attributes));
}

export function validatePlannerInput(input: PlannerInput): void {
  if (!isLocalDate(input.startDate)) throw new EngineError("INVALID_PLAN_INPUT", { field: "startDate" });
  if (input.medianWakeTime !== null && parseClock(input.medianWakeTime) === null) {
    throw new EngineError("INVALID_PLAN_INPUT", { field: "medianWakeTime" });
  }
}

export function validateSelection(input: PlannerInput, selection: readonly QuestSelection[]): void {
  if (selection.length < MIN_PLAN_QUESTS) throw invalidSelection();
  const seen = new Set<QuestId>();
  for (const item of selection) {
    const quest = questById(item.questId);
    if (seen.has(quest.id)) throw invalidSelection();
    seen.add(quest.id);
    if (!isQuestAllowed(quest, input.signals)) throw invalidSelection();
    const isSleepQuest = quest.id === WAKE_QUEST || quest.id === BEDTIME_QUEST;
    if (isSleepQuest && input.signals.wakeTarget === null) throw invalidSelection();
    if (quest.id === STEPS_QUEST && !hasStepsBaseline(input)) throw invalidSelection();
  }
}
