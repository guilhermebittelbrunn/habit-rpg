import {
  ADVANCE_MIN_RATE,
  FULL_DAY_XP,
  GRADUATION_XP,
  MINIMAL_COMPLETION_XP_DIVISOR,
  QUEST_XP,
  START_BONUS_COMPLETIONS,
  START_BONUS_XP,
  STREAK_MILESTONE_XP,
  WEEK_BONUS_XP,
} from "../constants";
import { isDoneOn, type ProgramState, scheduledOn, validateProgramState } from "../progression/day";
import { validateLocalDate } from "../progression/validate";
import type { CompletionRecord, LocalDate, QuestId, XpEntry, XpKind } from "../types";
import { overallStreak } from "./streaks";

function entry(kind: XpKind, amount: number, date: LocalDate, extra: Partial<XpEntry> = {}): XpEntry {
  return { kind, amount, date, questId: null, weekNumber: null, streakDays: null, ...extra };
}

export interface CompletionXpInput {
  questId: QuestId;
  date: LocalDate;
  /** Done as the minimal version on a difficult day. */
  minimal: boolean;
  /** Weeks 1 to 3 of the quest, when the minimal version is the goal itself. */
  minimalPhase: boolean;
  /** Completions of this quest recorded before this one, in every program. */
  priorCompletions: number;
}

export function completionXp(input: CompletionXpInput): XpEntry[] {
  const halved = input.minimal && !input.minimalPhase;
  const scale = (amount: number) => (halved ? Math.floor(amount / MINIMAL_COMPLETION_XP_DIVISOR) : amount);
  const entries = [entry("quest", scale(QUEST_XP), input.date, { questId: input.questId })];
  if (input.priorCompletions < START_BONUS_COMPLETIONS) {
    entries.push(entry("start_bonus", scale(START_BONUS_XP), input.date, { questId: input.questId }));
  }
  return entries;
}

export interface DayBonusInput extends ProgramState {
  /** Every completion up to and including `date`. */
  completions: readonly CompletionRecord[];
  date: LocalDate;
  /** Streak days of milestones already paid in this program, other than on `date`. */
  paidMilestones: readonly number[];
}

/** Full-day bonus and the streak-contract milestone for one day; recomputed whenever the day changes. */
export function dayBonusXp(input: DayBonusInput): XpEntry[] {
  validateProgramState(input);
  validateLocalDate(input.date);
  const entries: XpEntry[] = [];
  const scheduled = scheduledOn(input, input.date);
  const fullDay =
    scheduled.length > 0 &&
    scheduled.every(({ item }) => isDoneOn(input.completions, item.questId, input.date));
  if (fullDay) entries.push(entry("full_day", FULL_DAY_XP, input.date));

  const contract = input.program.streakContract;
  if (contract !== null && !input.paidMilestones.includes(contract)) {
    const streak = overallStreak({ ...input, today: input.date });
    if (streak >= contract) {
      entries.push(
        entry("streak_milestone", STREAK_MILESTONE_XP[contract], input.date, { streakDays: contract }),
      );
    }
  }
  return entries;
}

export function weekBonusXp(
  weekNumber: number,
  lastDay: LocalDate,
  done: number,
  scheduled: number,
): XpEntry[] {
  if (scheduled === 0 || done / scheduled < ADVANCE_MIN_RATE) return [];
  return [entry("week", WEEK_BONUS_XP, lastDay, { weekNumber })];
}

export function graduationXp(questId: QuestId, weekNumber: number, date: LocalDate): XpEntry {
  return entry("graduation", GRADUATION_XP, date, { questId, weekNumber });
}
