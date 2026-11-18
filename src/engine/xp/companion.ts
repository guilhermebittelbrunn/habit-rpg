import { COMPANION_STAGE_BY_PHASE } from "../constants";
import type { CompanionStage, ProgramPhase } from "../types";

export function companionStage(phase: ProgramPhase): CompanionStage {
  return COMPANION_STAGE_BY_PHASE[phase];
}
