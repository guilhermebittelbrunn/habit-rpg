import { PROGRAM_DAYS } from "../constants";
import { validateProgramState } from "../progression/day";
import { validateLocalDate } from "../progression/validate";
import { programDayNumber } from "../progression/weeks";
import type { ProfileProgress } from "../types";
import { type InsightInput, lastShownDay } from "./rates";

/** Day of the program and completions so far; a minimal completion counts as done. */
export function profileProgress(input: InsightInput): ProfileProgress {
  validateProgramState(input);
  validateLocalDate(input.today);
  const { program } = input;
  const last = lastShownDay(input);
  const dayNumber = Math.min(PROGRAM_DAYS, Math.max(1, programDayNumber(program.startDate, input.today)));
  const doneCount = input.completions.filter(
    (completion) => completion.date >= program.startDate && completion.date <= last,
  ).length;
  return { dayNumber, totalDays: PROGRAM_DAYS, doneCount };
}
