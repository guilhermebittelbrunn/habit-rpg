import { addDays } from "../calendar";
import { ratePercent } from "../progression/cards";
import { isDoneOn, type ProgramState, scheduledOn, validateProgramState } from "../progression/day";
import { catalogQuest, validateLocalDate } from "../progression/validate";
import { programWeekOf, weekLastDay } from "../progression/weeks";
import {
  type CompletionHistory,
  type CompletionRecord,
  type LocalDate,
  PILLARS,
  type Pillar,
  type WeekCompletion,
} from "../types";

export interface InsightInput extends ProgramState {
  completions: readonly CompletionRecord[];
  today: LocalDate;
}

interface Tally {
  done: number;
  scheduled: number;
}

/** Last closed day of the program: yesterday, capped at Day 66. */
function lastClosedDay(input: InsightInput): LocalDate {
  let last = addDays(input.today, -1);
  if (last > input.program.endDate) last = input.program.endDate;
  return last;
}

/**
 * Completion over the days that are already over. Today only counts tomorrow, so the rate does not drop every
 * morning; a skipped quest counts as not done.
 */
export function completionHistory(input: InsightInput): CompletionHistory {
  validateProgramState(input);
  validateLocalDate(input.today);
  const { program } = input;
  const last = lastClosedDay(input);
  const byWeek = new Map<number, Tally>();
  const byPillar = Object.fromEntries(PILLARS.map((pillar) => [pillar, { done: 0, scheduled: 0 }])) as Record<
    Pillar,
    Tally
  >;

  for (let date = program.startDate; date <= last; date = addDays(date, 1)) {
    const weekNumber = programWeekOf(program.startDate, date);
    const week = byWeek.get(weekNumber) ?? { done: 0, scheduled: 0 };
    byWeek.set(weekNumber, week);
    for (const { item } of scheduledOn(input, date)) {
      const done = isDoneOn(input.completions, item.questId, date) ? 1 : 0;
      for (const tally of [week, byPillar[catalogQuest(item.questId).pillar]]) {
        tally.scheduled += 1;
        tally.done += done;
      }
    }
  }

  const weeks: WeekCompletion[] = [...byWeek.entries()]
    .sort(([a], [b]) => a - b)
    .map(([weekNumber, { done, scheduled }]) => ({
      weekNumber,
      done,
      scheduled,
      percent: ratePercent(done, scheduled),
      inProgress: weekLastDay(program, weekNumber) >= input.today,
    }));
  const pillars = PILLARS.map((pillar) => {
    const { done, scheduled } = byPillar[pillar];
    return { pillar, done, scheduled, percent: ratePercent(done, scheduled) };
  });
  return { weeks, pillars };
}
