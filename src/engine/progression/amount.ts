import { AMOUNT_STEP_BY_QUEST, GOAL_ROUNDING_TOLERANCE } from "../constants";
import type {
  AmountRecord,
  CompletionRecord,
  DayQuest,
  Energy,
  LocalDate,
  QuestAmountView,
  QuestId,
} from "../types";
import { requireEditableDay } from "./access";
import { isDoneOn, type ProgramState, questsForDay } from "./day";
import { invalidProgress } from "./validate";

/** Size of one tap in the goal's unit; null for quests that are only done or not done. */
export function amountStepOf(questId: QuestId): number | null {
  return AMOUNT_STEP_BY_QUEST[questId] ?? null;
}

export interface AmountChangeInput extends ProgramState {
  questId: QuestId;
  date: LocalDate;
  today: LocalDate;
  /** Energy checked in on `date`. */
  energy: Energy | null;
  /** Amount already recorded for the quest on `date`; 0 without a record. */
  current: number;
  completions: readonly CompletionRecord[];
  direction: "add" | "remove";
}

/**
 * set: only the amount changes. complete: the amount reaches the day's goal and the quest is completed with it.
 * undo: the amount falls below the goal of a done quest and the completion goes. unchanged: nothing to write.
 */
export type AmountChange =
  | { kind: "set"; amount: number }
  | { kind: "complete"; amount: number }
  | { kind: "undo"; amount: number }
  | { kind: "unchanged" };

function reaches(amount: number, goal: number): boolean {
  return amount + GOAL_ROUNDING_TOLERANCE >= goal;
}

/**
 * One tap adds or removes a step. The partial amount is worth no XP: the quest is completed by the tap that
 * reaches the day's goal, and removing a step below the goal of a done quest takes the completion back.
 */
export function planAmountChange(input: AmountChangeInput): AmountChange {
  requireEditableDay(input.program, input.today, input.date);
  const step = amountStepOf(input.questId);
  if (step === null) throw invalidProgress("quest");
  if (!(Number.isFinite(input.current) && input.current >= 0)) throw invalidProgress("amount");
  const dayQuest = questsForDay(input).find((quest) => quest.questId === input.questId);
  if (!dayQuest || dayQuest.dayGoal === null) throw invalidProgress("quest");
  const goal = dayQuest.dayGoal;
  const done = isDoneOn(input.completions, input.questId, input.date);

  if (input.direction === "add") {
    if (done) return { kind: "unchanged" };
    const next = input.current + step;
    return reaches(next, goal) ? { kind: "complete", amount: next } : { kind: "set", amount: next };
  }

  // A completion that came without taps (rescue, skip sheet, quest screen) has nothing to remove but itself.
  if (input.current <= GOAL_ROUNDING_TOLERANCE)
    return done ? { kind: "undo", amount: 0 } : { kind: "unchanged" };
  const next = Math.max(0, input.current - step);
  return done && !reaches(next, goal) ? { kind: "undo", amount: next } : { kind: "set", amount: next };
}

/** The board's view of a quest's amount on its day; null for quests without steps or without a goal. */
export function amountView(
  dayQuest: DayQuest,
  date: LocalDate,
  amounts: readonly AmountRecord[],
): QuestAmountView | null {
  const step = amountStepOf(dayQuest.questId);
  const goal = dayQuest.dayGoal;
  if (step === null || goal === null) return null;
  const amount =
    amounts.find((record) => record.questId === dayQuest.questId && record.date === date)?.amount ?? 0;
  return { amount, goal, step, progress: goal > 0 ? Math.min(1, amount / goal) : 1 };
}
