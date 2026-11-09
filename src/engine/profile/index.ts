import type { HealthBaselineInput, Profile, QuestionnaireSignals } from "../types";
import { computeDay1Attributes } from "./attributes";
import { pickFocus } from "./focus";
import { computePillars } from "./pillars";
import { classifyResetType } from "./resetType";

export { computeDay1Attributes } from "./attributes";
export { pickFocus } from "./focus";
export { clampPillar, computePillars } from "./pillars";
export { classifyResetType } from "./resetType";

export interface ProfileInput {
  signals: QuestionnaireSignals;
  /** null when the health read did not happen (permission denied, no device data). */
  baseline: HealthBaselineInput | null;
}

export function buildProfile(input: ProfileInput): Profile {
  const pillars = computePillars(input.signals, input.baseline);
  return {
    pillars,
    focus: pickFocus(pillars, input.signals.areas),
    resetType: classifyResetType(input.signals),
    day1Attributes: computeDay1Attributes(pillars),
  };
}
