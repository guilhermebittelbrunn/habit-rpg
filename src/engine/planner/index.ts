import { addDays } from "../calendar";
import { FLEXIBLE_RHYTHMS, PROGRAM_DAYS } from "../constants";
import type {
  Plan,
  PlannedQuest,
  Quest,
  QuestionnaireSignals,
  QuestSelection,
  SubstituteAction,
} from "../types";
import { createAnchorPicker } from "./anchors";
import { type PlannerInput, questById, validatePlannerInput, validateSelection } from "./context";
import { computeDoseLevel } from "./dose";
import { planGoal, questMinutes, weekFrequency } from "./goals";
import { availableDays, spreadDays } from "./schedule";
import { selectQuests } from "./select";

export { questAlternatives } from "./alternatives";
export type { PlannerInput } from "./context";
export { clampDoseLevel, computeDoseLevel, confidenceToDoseScale } from "./dose";
export { anchorOptions, canRemoveQuest, removeQuest, setQuestAnchor, swapQuest } from "./edit";
export {
  isUsageLimit,
  planGoal,
  questMinutes,
  roundTowardStart,
  wakeWindow,
  weekFrequency,
} from "./goals";
export { obstaclePlan } from "./obstacles";
export { availableDays, spreadDays } from "./schedule";
export { type ScoreContext, scoreQuest } from "./score";
export { selectQuests } from "./select";

function substituteFor(quest: Quest, signals: QuestionnaireSignals): SubstituteAction | null {
  if (!quest.substitute || signals.relapseTrigger === null) return null;
  return quest.substitute[signals.relapseTrigger];
}

/** Step 7 plus goals, frequency and days for a selection, either the planner's own or one edited in review. */
export function composePlan(input: PlannerInput, selection: readonly QuestSelection[]): Plan {
  validatePlannerInput(input);
  validateSelection(input, selection);
  const { signals, startDate } = input;
  const doseLevel = computeDoseLevel(signals, input.profile.resetType);
  const pickAnchor = createAnchorPicker(signals);
  const flexible = FLEXIBLE_RHYTHMS.includes(signals.rhythm);
  let spreadShift = 0;

  const quests = selection.map((item): PlannedQuest => {
    const quest = questById(item.questId);
    const goal = planGoal(quest, doseLevel, input);
    const available = availableDays(quest, startDate);
    const frequency = weekFrequency(quest, doseLevel, available.length);
    const shift = frequency < available.length ? spreadShift++ : 0;
    return {
      questId: quest.id,
      step: item.step,
      score: item.score,
      anchor: pickAnchor(quest, item.anchor),
      goal,
      frequency,
      days: spreadDays(available, frequency, shift),
      flexible,
      substitute: substituteFor(quest, signals),
      minutes: questMinutes(goal),
    };
  });

  return { startDate, endDate: addDays(startDate, PROGRAM_DAYS - 1), doseLevel, quests };
}

export function buildPlan(input: PlannerInput): Plan {
  return composePlan(input, selectQuests(input));
}
