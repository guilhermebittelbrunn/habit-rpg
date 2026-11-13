import { STREAK_MILESTONE_XP } from "../constants";
import { validateLocalDate, validateProgram } from "../progression/validate";
import {
  type ContractOption,
  type LocalDate,
  type ProgramInfo,
  STREAK_CONTRACTS,
  type StreakContract,
  type XpEntry,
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

/** The program's contract once its milestone bonus is in the ledger; undoing the day that paid it takes it back. */
export function keptContract(
  program: Pick<ProgramInfo, "streakContract">,
  xpEntries: readonly Pick<XpEntry, "kind" | "streakDays">[],
): StreakContract | null {
  const contract = program.streakContract;
  if (contract === null) return null;
  const paid = xpEntries.some((entry) => entry.kind === "streak_milestone" && entry.streakDays === contract);
  return paid ? contract : null;
}
