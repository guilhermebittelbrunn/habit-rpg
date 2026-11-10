import { addDays } from "../calendar";
import { RESCUE_AFTER_MISSES } from "../constants";
import { isDoneOn, type ProgramState } from "../progression/day";
import { questOccurrences } from "../progression/rescue";
import type { CompletionRecord, LocalDate, ProgramQuest } from "../types";

/**
 * True on the occurrence where the quest enters rescue: the two occurrences before it went undone and the one
 * before those was done or does not exist, so a run of misses gets one alert. An occurrence without a completion
 * counts as a miss, which projects the alert onto future days while the app stays closed.
 */
export function rescueStartsOn(
  state: ProgramState,
  completions: readonly CompletionRecord[],
  quest: ProgramQuest,
  date: LocalDate,
): boolean {
  const before = questOccurrences(state.program, state.weeks, quest.questId, addDays(date, -1)).filter(
    (occurrence) => occurrence >= quest.startDate,
  );
  const misses = before.slice(-RESCUE_AFTER_MISSES);
  if (misses.length < RESCUE_AFTER_MISSES) return false;
  if (misses.some((occurrence) => isDoneOn(completions, quest.questId, occurrence))) return false;
  const earlier = before[before.length - RESCUE_AFTER_MISSES - 1];
  return earlier === undefined || isDoneOn(completions, quest.questId, earlier);
}
