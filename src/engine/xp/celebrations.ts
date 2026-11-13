import { PROGRAM_DAYS } from "../constants";
import { type ProgramState, scheduledOn, validateProgramState } from "../progression/day";
import type { PhaseChangeCelebration } from "../progression/phases";
import { validateLocalDate } from "../progression/validate";
import { programDayNumber } from "../progression/weeks";
import type {
  AttributeScores,
  CompletionRecord,
  LocalDate,
  QuestId,
  StreakContract,
  WeekReviewResult,
  XpEntry,
  XpKind,
} from "../types";
import { currentAttributes } from "./attributes";
import { reachedMilestones } from "./contract";
import { type LevelProgress, type LevelTier, levelForXp, levelProgress, levelTier } from "./level";
import { overallStreak } from "./streaks";
import { isFullDay } from "./xp";

export interface CelebrationMarks {
  /** Day of the last "day complete" shown. */
  dayCompleteOn: LocalDate | null;
  /** Highest level already celebrated. */
  level: number | null;
  /** Day of the streak milestone already shown. */
  streakMilestoneOn: LocalDate | null;
}

export interface DayCompleteSummary {
  date: LocalDate;
  dayNumber: number;
  totalDays: number;
  /** Quests scheduled on the day, all done. */
  questCount: number;
  xp: { total: number; quests: number; bonus: number };
  /** Overall streak counted up to the day. */
  streak: number;
  /** XP of every program after the completion. */
  totalXp: number;
  level: LevelProgress;
}

export interface LevelUpCelebration {
  level: number;
  tier: LevelTier;
  /** The level opened a tier the person had not reached before this action. */
  opensTier: boolean;
  /** XP of every program after the action. */
  totalXp: number;
  progress: LevelProgress;
  attributes: AttributeScores;
}

export interface StreakMilestoneCelebration {
  /** Day the milestone was paid. */
  date: LocalDate;
  contract: StreakContract;
  xp: number;
  /** Overall streak counted up to `date`. */
  streak: number;
  /** Every milestone the streak has passed, ascending. */
  reached: readonly StreakContract[];
}

export type GraduationSlot = { kind: "filled"; questId: QuestId; weekNumber: number } | { kind: "open" };

export type CelebrationEvent =
  | { kind: "day_complete"; summary: DayCompleteSummary }
  | ({ kind: "level_up" } & LevelUpCelebration)
  | { kind: "graduation"; questId: QuestId; xp: number; slot: GraduationSlot }
  | ({ kind: "streak_milestone" } & StreakMilestoneCelebration)
  | ({ kind: "phase_change" } & PhaseChangeCelebration);

export type CelebrationKind = CelebrationEvent["kind"];

type LedgerEntry = Pick<XpEntry, "kind" | "amount" | "date">;

interface LevelInput {
  totalXpBefore: number;
  totalXpAfter: number;
  marks: CelebrationMarks;
  day1: AttributeScores;
  /** Completions of the program after the action. */
  completions: readonly CompletionRecord[];
}

export interface DayCompleteSummaryInput extends ProgramState {
  date: LocalDate;
  completions: readonly CompletionRecord[];
  /** XP ledger of the program. */
  xpEntries: readonly LedgerEntry[];
  /** XP of every program. */
  totalXp: number;
}

export interface CompletionCelebrationInput extends ProgramState, LevelInput {
  /** Day of the completion. */
  date: LocalDate;
  today: LocalDate;
  completionsBefore: readonly CompletionRecord[];
  /** XP ledger of the program after the action. */
  xpEntries: readonly LedgerEntry[];
}

export interface ReviewCelebrationInput extends LevelInput {
  /** Review result with the person's choices applied. */
  applied: WeekReviewResult;
}

const QUEST_XP_KINDS: readonly XpKind[] = ["quest", "start_bonus"];
const DAY_BONUS_XP_KINDS: readonly XpKind[] = ["full_day", "streak_milestone"];

function sumOn(entries: readonly LedgerEntry[], date: LocalDate, kinds: readonly XpKind[]): number {
  return entries
    .filter((entry) => entry.date === date && kinds.includes(entry.kind))
    .reduce((sum, entry) => sum + entry.amount, 0);
}

/** What the "day complete" screen shows: the day, its XP split into quests and bonus, the streak and the level. */
export function dayCompleteSummary(input: DayCompleteSummaryInput): DayCompleteSummary {
  validateProgramState(input);
  validateLocalDate(input.date);
  const quests = sumOn(input.xpEntries, input.date, QUEST_XP_KINDS);
  const bonus = sumOn(input.xpEntries, input.date, DAY_BONUS_XP_KINDS);
  return {
    date: input.date,
    dayNumber: programDayNumber(input.program.startDate, input.date),
    totalDays: PROGRAM_DAYS,
    questCount: scheduledOn(input, input.date).length,
    xp: { total: quests + bonus, quests, bonus },
    streak: overallStreak({ ...input, today: input.date }),
    totalXp: input.totalXp,
    level: levelProgress(input.totalXp),
  };
}

/**
 * A level is celebrated once: only when the action reaches a level above both the level before it and the highest
 * one already shown, which keeps an undo followed by a redo from showing it again. Skipped levels collapse into
 * the last one.
 */
function levelUp(input: LevelInput): LevelUpCelebration | null {
  const base = Math.max(levelForXp(input.totalXpBefore), input.marks.level ?? 0);
  const level = levelForXp(input.totalXpAfter);
  if (level <= base) return null;
  const tier = levelTier(level);
  return {
    level,
    tier,
    opensTier: tier > levelTier(base),
    totalXp: input.totalXpAfter,
    progress: levelProgress(input.totalXpAfter),
    attributes: currentAttributes(input.day1, input.completions),
  };
}

/**
 * The contract milestone in the program's ledger that was not shown yet, even when editing yesterday paid it: it
 * happens once per program and is the reward the person chose. An undo followed by a redo keeps the date, so it
 * does not show twice. If a file brings more than one, the latest wins.
 */
function streakMilestone(input: CompletionCelebrationInput): StreakMilestoneCelebration | null {
  const contract = input.program.streakContract;
  if (contract === null) return null;
  const paid = input.xpEntries
    .filter((entry) => entry.kind === "streak_milestone")
    .reduce<LedgerEntry | null>(
      (latest, entry) => (latest && latest.date >= entry.date ? latest : entry),
      null,
    );
  if (!paid || paid.date === input.marks.streakMilestoneOn) return null;
  const streak = overallStreak({ ...input, today: paid.date });
  return { date: paid.date, contract, xp: paid.amount, streak, reached: reachedMilestones(streak) };
}

/** Celebrations of a saved completion, in the order they show: the complete day, the new level, the milestone. */
export function completionCelebrations(input: CompletionCelebrationInput): CelebrationEvent[] {
  validateProgramState(input);
  validateLocalDate(input.date);
  validateLocalDate(input.today);
  const events: CelebrationEvent[] = [];
  const completedToday =
    input.date === input.today &&
    input.marks.dayCompleteOn !== input.date &&
    !isFullDay({ ...input, completions: input.completionsBefore }) &&
    isFullDay(input);
  if (completedToday) {
    events.push({
      kind: "day_complete",
      summary: dayCompleteSummary({ ...input, totalXp: input.totalXpAfter }),
    });
  }
  const level = levelUp(input);
  if (level) events.push({ kind: "level_up", ...level });
  const milestone = streakMilestone(input);
  if (milestone) events.push({ kind: "streak_milestone", ...milestone });
  return events;
}

function graduationXpOf(entries: readonly XpEntry[], questId: QuestId): number {
  return entries
    .filter((entry) => entry.kind === "graduation" && entry.questId === questId)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

/**
 * Celebrations of a confirmed review: one per graduated quest, then the new level. The accepted suggestion fills
 * the slot of the first graduation; any other graduation shows its slot as open.
 */
export function reviewCelebrations(input: ReviewCelebrationInput): CelebrationEvent[] {
  const { applied } = input;
  const suggested = applied.addedQuests.find((quest) => quest.origin === "suggestion");
  const graduated = applied.quests.filter((quest) => quest.outcome === "graduate");
  const events: CelebrationEvent[] = graduated.map((quest, index) => ({
    kind: "graduation",
    questId: quest.questId,
    xp: graduationXpOf(applied.xp, quest.questId),
    slot:
      index === 0 && suggested && applied.nextWeek
        ? { kind: "filled", questId: suggested.questId, weekNumber: applied.nextWeek.weekNumber }
        : { kind: "open" },
  }));
  const level = levelUp(input);
  if (level) events.push({ kind: "level_up", ...level });
  return events;
}

/** Marks after the events are shown: the complete day, the highest level and the milestone's day. */
export function markCelebrations(
  marks: CelebrationMarks,
  events: readonly CelebrationEvent[],
): CelebrationMarks {
  let { dayCompleteOn, level, streakMilestoneOn } = marks;
  for (const event of events) {
    if (event.kind === "day_complete") dayCompleteOn = event.summary.date;
    if (event.kind === "level_up") level = Math.max(level ?? 0, event.level);
    if (event.kind === "streak_milestone") streakMilestoneOn = event.date;
  }
  return { dayCompleteOn, level, streakMilestoneOn };
}
