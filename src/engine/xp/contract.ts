import { STREAK_MILESTONE_XP } from "../constants";
import { validateLocalDate, validateProgram } from "../progression/validate";
import {
  type ContractOption,
  type LocalDate,
  type ProgramInfo,
  STREAK_CONTRACTS,
  type StreakContract,
} from "../types";

export function contractOptions(): ContractOption[] {
  return STREAK_CONTRACTS.map((days) => ({ days, xp: STREAK_MILESTONE_XP[days] }));
}

/** A program without a contract asks for one until Day 66 is over, including before Day 1. */
export function needsContract(program: ProgramInfo, today: LocalDate): boolean {
  validateProgram(program);
  validateLocalDate(today);
  return program.streakContract === null && today <= program.endDate;
}

export function reachedMilestones(streak: number): StreakContract[] {
  return STREAK_CONTRACTS.filter((days) => days <= streak);
}
