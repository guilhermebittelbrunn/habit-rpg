import {
  CONFIDENCE_MAX,
  CONFIDENCE_MIN,
  DOSE_LEVEL_MAX,
  DOSE_LEVEL_MIN,
  RESET_TYPE_DOSE_ADJUSTMENT,
} from "../constants";
import { scaleLevel } from "../questionnaire/signals";
import type { DoseLevel, QuestionnaireSignals, ResetType } from "../types";

/** Linear map of S7 (1 to 10) onto the dose scale (1 to 4). */
export function confidenceToDoseScale(confidence: number): number {
  return (
    DOSE_LEVEL_MIN +
    ((confidence - CONFIDENCE_MIN) * (DOSE_LEVEL_MAX - DOSE_LEVEL_MIN)) / (CONFIDENCE_MAX - CONFIDENCE_MIN)
  );
}

export function clampDoseLevel(value: number): DoseLevel {
  return Math.min(DOSE_LEVEL_MAX, Math.max(DOSE_LEVEL_MIN, value)) as DoseLevel;
}

export function computeDoseLevel(signals: QuestionnaireSignals, resetType: ResetType): DoseLevel {
  const levels = [
    scaleLevel("S8", signals.challenge),
    scaleLevel("S6", signals.discipline),
    confidenceToDoseScale(signals.confidence),
  ];
  const mean = levels.reduce((sum, level) => sum + level, 0) / levels.length;
  return clampDoseLevel(Math.round(mean) + RESET_TYPE_DOSE_ADJUSTMENT[resetType]);
}
