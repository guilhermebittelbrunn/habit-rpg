import { STRIVER_MAX_CONFIDENCE } from "../constants";
import type { Area } from "../questionnaire/options";
import { scaleLevel } from "../questionnaire/signals";
import type { QuestionnaireSignals, ResetType } from "../types";

/** Order matters: the first matching rule wins. */
export function classifyResetType(signals: QuestionnaireSignals): ResetType {
  const hasArea = (area: Area) => signals.areas.some((weighted) => weighted.area === area);
  const disciplineLevel = scaleLevel("S6", signals.discipline);

  if (hasArea("crisis") || signals.lifeState === "rock_bottom") return "rebuilder";
  if (signals.fitnessLevel === "beginner" || signals.discipline === "stuck_on_basics") return "starter";
  if (signals.obstacle === "give_up_fast") return "fighter";
  if (signals.discipline === "high_performance" && signals.confidence <= STRIVER_MAX_CONFIDENCE) {
    return "striver";
  }
  if (signals.discipline === "disciplined") return "disciplined";
  if (signals.lifeState === "satisfied" && disciplineLevel >= scaleLevel("S6", "need_structure")) {
    return "optimizer";
  }
  if (hasArea("purpose") || hasArea("mental")) return "seeker";
  return "challenger";
}
