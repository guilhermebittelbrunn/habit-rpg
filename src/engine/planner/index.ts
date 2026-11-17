import type { Plan } from "../types";
import { composePlan } from "./compose";
import type { PlannerInput } from "./context";
import { selectQuests } from "./select";

export { questAlternatives } from "./alternatives";
export { composePlan } from "./compose";
export type { PlannerInput } from "./context";
export { clampDoseLevel, computeDoseLevel, confidenceToDoseScale } from "./dose";
export {
  anchorOptions,
  canRemoveQuest,
  currentDaysQuestion,
  removeQuest,
  setQuestAnchor,
  setQuestCurrentDays,
  swapQuest,
} from "./edit";
export {
  initialGoalValue,
  isUsageLimit,
  planGoal,
  questMinutes,
  roundToTenth,
  roundTowardStart,
  sessionDistanceKm,
  treadmillStart,
  wakeWindow,
  weekFrequency,
} from "./goals";
export {
  clampStartDate,
  type JourneySummaryInput,
  journeySummary,
  plannedWeekItem,
  startDateOptions,
} from "./journey";
export { obstaclePlan } from "./obstacles";
export { preferredQuests } from "./preferred";
export {
  availableDays,
  followsAvailableWeekdays,
  spreadDays,
  startDayLimit,
  weekOneDays,
} from "./schedule";
export { type ScoreContext, scoreQuest } from "./score";
export { selectQuests } from "./select";
export { asksCurrentDays, currentTrainingDays, suggestedCurrentDays } from "./training";

export function buildPlan(input: PlannerInput): Plan {
  return composePlan(input, selectQuests(input));
}
