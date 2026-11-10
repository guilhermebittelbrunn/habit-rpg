import { addDays } from "../calendar";
import { requireEditableDay } from "../progression/access";
import { isDoneOn, type ProgramState, questsForDay, validateProgramState } from "../progression/day";
import { invalidProgress, validateLocalDate } from "../progression/validate";
import type { CompletionDayXp, CompletionRecord, DayXp, Energy, LocalDate, QuestId, XpEntry } from "../types";
import { completionXp, dayBonusXp } from "./xp";

export interface DayBonusRebuildInput extends ProgramState {
  /** Every completion of the program, with the change already applied. */
  completions: readonly CompletionRecord[];
  from: LocalDate;
  today: LocalDate;
  /** Streak days of milestones paid on days before `from`. */
  paidMilestones: readonly number[];
}

/**
 * Bonuses of `from` and of every later day up to today, capped at Day 66. A streak milestone of today depends
 * on yesterday, so changing a past day changes the days after it too.
 */
export function rebuildDayBonuses(input: DayBonusRebuildInput): DayXp[] {
  validateProgramState(input);
  validateLocalDate(input.from);
  validateLocalDate(input.today);
  let last = input.today;
  if (last > input.program.endDate) last = input.program.endDate;
  const paid = [...input.paidMilestones];
  const days: DayXp[] = [];
  for (let date = input.from; date <= last; date = addDays(date, 1)) {
    const entries = dayBonusXp({ ...input, date, paidMilestones: paid });
    for (const entry of entries) {
      if (entry.kind === "streak_milestone" && entry.streakDays !== null) paid.push(entry.streakDays);
    }
    days.push({ date, entries });
  }
  return days;
}

export interface CompletionPlanInput extends ProgramState {
  questId: QuestId;
  date: LocalDate;
  today: LocalDate;
  /** Energy checked in on `date`. */
  energy: Energy | null;
  /** Completions of the program, without the new one. */
  completions: readonly CompletionRecord[];
  /** Completions of this quest before `date`, in every program. */
  priorCompletions: number;
  /** Streak days of milestones paid on days before `date`. */
  paidMilestones: readonly number[];
}

export interface CompletionPlan {
  minimal: boolean;
  questXp: readonly XpEntry[];
  /** The edited day first, then each later day up to today (capped at Day 66). */
  days: readonly DayXp[];
  /** XP of this quest's completions on later days up to today, recounted for the start bonus. */
  laterQuestXp: readonly CompletionDayXp[];
}

interface LaterQuestXpInput {
  program: ProgramState["program"];
  questId: QuestId;
  from: LocalDate;
  today: LocalDate;
  /** Completions of the program, with the change already applied. */
  completions: readonly CompletionRecord[];
  priorCompletions: number;
}

/**
 * The start bonus follows the order of the days: editing a day moves which later completion of the quest is
 * still among the first ones, so each later completion is priced again.
 */
function laterQuestXp(input: LaterQuestXpInput): CompletionDayXp[] {
  let last = input.today;
  if (last > input.program.endDate) last = input.program.endDate;
  let prior = input.priorCompletions + (isDoneOn(input.completions, input.questId, input.from) ? 1 : 0);
  const days: CompletionDayXp[] = [];
  for (let date = addDays(input.from, 1); date <= last; date = addDays(date, 1)) {
    const completion = input.completions.find(
      (candidate) => candidate.questId === input.questId && candidate.date === date,
    );
    if (!completion) continue;
    const entries = completionXp({
      questId: input.questId,
      date,
      minimal: completion.minimal,
      // A completion is stored as minimal only outside the minimal phase, so `minimal` alone decides the halving.
      minimalPhase: false,
      priorCompletions: prior,
    });
    days.push({ date, entries });
    prior += 1;
  }
  return days;
}

export function planCompletion(input: CompletionPlanInput): CompletionPlan {
  requireEditableDay(input.program, input.today, input.date);
  const dayQuest = questsForDay(input).find((quest) => quest.questId === input.questId);
  if (!dayQuest) throw invalidProgress("quest");
  const minimal = dayQuest.difficultMinimal;
  const questXp = completionXp({
    questId: input.questId,
    date: input.date,
    minimal,
    minimalPhase: dayQuest.minimalPhase,
    priorCompletions: input.priorCompletions,
  });
  const completions = isDoneOn(input.completions, input.questId, input.date)
    ? input.completions
    : [...input.completions, { questId: input.questId, date: input.date, minimal }];
  return {
    minimal,
    questXp,
    days: rebuildDayBonuses({ ...input, completions, from: input.date }),
    laterQuestXp: laterQuestXp({ ...input, completions, from: input.date }),
  };
}

export type UndoPlanInput = Omit<CompletionPlanInput, "energy">;

export interface UndoPlan {
  /** The edited day first, then each later day up to today (capped at Day 66). */
  days: readonly DayXp[];
  /** XP of this quest's completions on later days up to today, recounted for the start bonus. */
  laterQuestXp: readonly CompletionDayXp[];
}

export function planUndo(input: UndoPlanInput): UndoPlan {
  requireEditableDay(input.program, input.today, input.date);
  const completions = input.completions.filter(
    (completion) => !(completion.questId === input.questId && completion.date === input.date),
  );
  return {
    days: rebuildDayBonuses({ ...input, completions, from: input.date }),
    laterQuestXp: laterQuestXp({ ...input, completions, from: input.date }),
  };
}
