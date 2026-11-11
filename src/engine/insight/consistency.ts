import { addDays } from "../calendar";
import { ADVANCE_MIN_RATE, CONSISTENCY_DAYS } from "../constants";
import { ratePercent } from "../progression/cards";
import { isDoneOn, scheduledOn, validateProgramState } from "../progression/day";
import { catalogQuest, validateLocalDate } from "../progression/validate";
import { isInProgram, programDayNumber, programWeekOf, weekStartDate } from "../progression/weeks";
import {
  type CompletionRate,
  type ConsistencyDay,
  type DailyConsistency,
  type LocalDate,
  PILLARS,
  type PillarRateRow,
  type QuestId,
  type QuestRateRow,
  type RateStanding,
  type WeekBreakdown,
} from "../types";
import { type InsightInput, lastClosedDay, lastShownDay } from "./rates";

interface Tally {
  done: number;
  scheduled: number;
}

/** Each quest scheduled on the date and whether it was done that day; a skip counts as not done. */
function dayResults(input: InsightInput, date: LocalDate): [QuestId, boolean][] {
  return scheduledOn(input, date).map(({ item }) => [
    item.questId,
    isDoneOn(input.completions, item.questId, date),
  ]);
}

function asRate({ done, scheduled }: Tally): CompletionRate {
  return { done, scheduled, percent: ratePercent(done, scheduled) };
}

/**
 * Done and scheduled per day over the last CONSISTENCY_DAYS days. Today stays open and out of the window's
 * rate, so the rate does not drop every morning.
 */
export function dailyConsistency(input: InsightInput): DailyConsistency {
  validateProgramState(input);
  validateLocalDate(input.today);
  const until = lastShownDay(input);

  const days: ConsistencyDay[] = Array.from({ length: CONSISTENCY_DAYS }, (_, index) => {
    const date = addDays(until, index - (CONSISTENCY_DAYS - 1));
    const inProgram = isInProgram(input.program, date);
    const results = inProgram ? dayResults(input, date) : [];
    const tally = { done: results.filter(([, done]) => done).length, scheduled: results.length };
    return {
      date,
      dayNumber: inProgram ? programDayNumber(input.program.startDate, date) : null,
      ...asRate(tally),
      open: date === input.today,
    };
  });

  const closed = days.filter((day) => !day.open);
  return {
    days,
    rate: asRate({
      done: closed.reduce((sum, day) => sum + day.done, 0),
      scheduled: closed.reduce((sum, day) => sum + day.scheduled, 0),
    }),
  };
}

function reachesAdvance({ done, scheduled }: Tally): boolean {
  return done / scheduled >= ADVANCE_MIN_RATE;
}

// Only a row under the advance band is at risk, so with every row at or above it nothing is highlighted.
// The exact ratio decides, not the rounded percent: 79.9% stays under the band, as in the weekly review.
function withStandings<T extends Tally>(rows: readonly T[]): (T & { standing: RateStanding })[] {
  let lowest: T | null = null;
  for (const row of rows) {
    if (reachesAdvance(row)) continue;
    if (lowest === null || row.done / row.scheduled < lowest.done / lowest.scheduled) lowest = row;
  }
  return rows.map((row) => ({
    ...row,
    standing: reachesAdvance(row) ? "advancing" : row === lowest ? "lowest" : "steady",
  }));
}

/**
 * Rates by quest and by pillar for the program week holding the last closed day, counting only its closed
 * days. null on Day 1, when no day is over yet.
 */
export function weekBreakdown(input: InsightInput): WeekBreakdown | null {
  validateProgramState(input);
  validateLocalDate(input.today);
  const { program } = input;
  const last = lastClosedDay(input);
  if (last < program.startDate) return null;
  const weekNumber = programWeekOf(program.startDate, last);

  const byQuest = new Map<QuestId, Tally>(
    input.quests.map((quest) => [quest.questId, { done: 0, scheduled: 0 }]),
  );
  for (let date = weekStartDate(program.startDate, weekNumber); date <= last; date = addDays(date, 1)) {
    for (const [questId, done] of dayResults(input, date)) {
      const tally = byQuest.get(questId);
      if (!tally) continue;
      tally.scheduled += 1;
      if (done) tally.done += 1;
    }
  }

  const questTallies = [...byQuest.entries()]
    .filter(([, tally]) => tally.scheduled > 0)
    .map(([questId, tally]) => ({ questId, ...asRate(tally) }));
  const quests: QuestRateRow[] = withStandings(questTallies);

  const pillarTallies = PILLARS.map((pillar) => {
    const tally = { done: 0, scheduled: 0 };
    for (const row of questTallies) {
      if (catalogQuest(row.questId).pillar !== pillar) continue;
      tally.done += row.done;
      tally.scheduled += row.scheduled;
    }
    return { pillar, ...asRate(tally) };
  }).filter((row) => row.scheduled > 0);
  const pillars: PillarRateRow[] = withStandings(pillarTallies);

  return {
    weekNumber,
    quests,
    pillars,
    lowestQuestId: quests.find((row) => row.standing === "lowest")?.questId ?? null,
  };
}
