import { isLocalDate, parseClock } from "../calendar";
import { availableQuests, isQuestAllowed, QUEST_CATALOG } from "../catalog";
import {
  BASE_QUESTS,
  BEDTIME_QUEST,
  DAYS_PER_WEEK,
  MIN_PLAN_QUESTS,
  PILLAR_BY_AREA,
  STEPS_QUEST,
  WAKE_QUEST,
} from "../constants";
import { EngineError } from "../errors";
import { measuredBaseline } from "../health";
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
import { asksCurrentDays } from "./training";

export interface PlannerInput {
  signals: QuestionnaireSignals;
  profile: Profile;
  /** null when the health read did not happen (permission denied, no device data). Counts only when measured. */
  baseline: HealthBaselineInput | null;
  /** Source of `baseline` and `medianWakeTime`; null when there was no health reading. */
  healthSource: HealthDataSource | null;
  /** `HH:mm` median of the last 14 days; null without sleep data. Counts only when measured. */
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
  return (measuredBaseline(input.baseline, input.healthSource)?.avgDailySteps ?? null) !== null;
}

/** Quests the person can do: restriction and equipment filters, and `steps` only with a measured steps baseline. */
export function eligibleQuests(input: PlannerInput): readonly Quest[] {
  return availableQuests(input.signals).filter(
    (quest) => quest.id !== STEPS_QUEST || hasStepsBaseline(input),
  );
}

export function areaPillarsOf(signals: QuestionnaireSignals): ReadonlySet<Pillar> {
  return new Set(signals.areas.map(({ area }) => PILLAR_BY_AREA[area]));
}

export function coveredAttributes(questIds: readonly QuestId[]): ReadonlySet<Attribute> {
  // Water and the social media limit train STR, CON, FOC and DIS for everyone; counting them would leave no Body
  // quest a new attribute, and every Body quest would lose the cut.
  return new Set(
    questIds.filter((id) => !BASE_QUESTS.includes(id)).flatMap((id) => questById(id).attributes),
  );
}

export function validatePlannerInput(input: PlannerInput): void {
  if (!isLocalDate(input.startDate)) throw new EngineError("INVALID_PLAN_INPUT", { field: "startDate" });
  if (input.medianWakeTime !== null && parseClock(input.medianWakeTime) === null) {
    throw new EngineError("INVALID_PLAN_INPUT", { field: "medianWakeTime" });
  }
  if (input.signals.availableWeekdays.length === 0) {
    throw new EngineError("INVALID_PLAN_INPUT", { field: "availableWeekdays" });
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
    if (item.currentDays !== undefined && !isValidCurrentDays(quest, item.currentDays))
      throw invalidSelection();
  }
}

/** A whole number of days in a week, for a quest that asks how often the person already does it. */
export function isValidCurrentDays(quest: Quest, days: number): boolean {
  return asksCurrentDays(quest) && Number.isInteger(days) && days >= 0 && days <= DAYS_PER_WEEK;
}
