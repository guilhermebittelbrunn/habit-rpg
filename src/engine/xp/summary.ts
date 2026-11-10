import { PROGRAM_DAYS } from "../constants";
import type { ProgramState } from "../progression/day";
import { validateLocalDate } from "../progression/validate";
import { programDayNumber, programPhase } from "../progression/weeks";
import type { CompletionRecord, LocalDate, ProgramPhase } from "../types";
import { type LevelProgress, levelProgress } from "./level";
import { overallStreak } from "./streaks";

export interface ProgramSummary {
  dayNumber: number;
  totalDays: number;
  phase: ProgramPhase;
  level: LevelProgress;
  overallStreak: number;
}

export interface ProgramSummaryInput extends ProgramState {
  completions: readonly CompletionRecord[];
  today: LocalDate;
  /** XP of every program. */
  totalXp: number;
}

export function programSummary(input: ProgramSummaryInput): ProgramSummary {
  validateLocalDate(input.today);
  const dayNumber = programDayNumber(input.program.startDate, input.today);
  return {
    dayNumber,
    totalDays: PROGRAM_DAYS,
    phase: programPhase(dayNumber),
    level: levelProgress(input.totalXp),
    overallStreak: overallStreak(input),
  };
}
