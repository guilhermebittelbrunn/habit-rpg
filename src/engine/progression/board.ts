import { isUsageLimit } from "../planner/goals";
import { ANCHORS, type Anchor } from "../questionnaire/options";
import type {
  AmountRecord,
  BoardQuest,
  CompletionRecord,
  DayBoard,
  Energy,
  GoalDisplay,
  LocalDate,
  PlanGoal,
  QuestDayStatus,
  SkipRecord,
} from "../types";
import { questStreak } from "../xp/streaks";
import { dayAccess, isClosedByReview, isEditableDay } from "./access";
import { amountView } from "./amount";
import { isDifficultDay, type ProgramState, programQuestOf, questsForDay } from "./day";
import { rescueStartsOn } from "./rescue";
import { catalogQuest } from "./validate";
import { programDayNumber } from "./weeks";

export function goalDisplay(goal: PlanGoal): GoalDisplay {
  switch (goal.kind) {
    case "yes_no":
      return { kind: "check" };
    case "wake_time":
    case "bedtime":
      return { kind: "clock" };
    case "steps":
      return { kind: "steps" };
    case "session":
      return { kind: "session" };
    case "amount":
      return { kind: "amount", unit: goal.unit, limit: isUsageLimit(goal) };
  }
}

/** Quests sharing an anchor form a chain: groups follow the order of the day, quests keep the plan order. */
export function groupByAnchor<T extends { anchor: Anchor }>(
  quests: readonly T[],
): { anchor: Anchor; quests: T[] }[] {
  return ANCHORS.map((anchor) => ({
    anchor,
    quests: quests.filter((quest) => quest.anchor === anchor),
  })).filter((group) => group.quests.length > 0);
}

export interface DayBoardInput extends ProgramState {
  date: LocalDate;
  today: LocalDate;
  /** Energy checked in on `date`. */
  energy: Energy | null;
  /** Completions of the program up to today. */
  completions: readonly CompletionRecord[];
  /** Skips on `date`. */
  skips: readonly SkipRecord[];
  /** Amounts recorded on `date`. */
  amounts?: readonly AmountRecord[];
}

function statusOf(completion: CompletionRecord | undefined, skip: SkipRecord | undefined): QuestDayStatus {
  if (completion) return "done";
  return skip ? "skipped" : "todo";
}

export function buildDayBoard(input: DayBoardInput): DayBoard {
  const access = dayAccess(input.program, input.today, input.date);
  const quests = questsForDay(input).map((dayQuest): BoardQuest => {
    const programQuest = programQuestOf(input.quests, dayQuest.questId);
    const completion = input.completions.find(
      (candidate) => candidate.questId === dayQuest.questId && candidate.date === input.date,
    );
    const skip = input.skips.find(
      (candidate) => candidate.questId === dayQuest.questId && candidate.date === input.date,
    );
    const status = statusOf(completion, skip);
    return {
      ...dayQuest,
      status,
      doneMinimal: completion?.minimal ?? false,
      skipReason: status === "skipped" ? (skip?.reason ?? null) : null,
      attributes: catalogQuest(dayQuest.questId).attributes,
      goalDisplay: goalDisplay(programQuest.goal),
      editable: isEditableDay(access) && !isClosedByReview(programQuest),
      streak: questStreak({
        program: input.program,
        weeks: input.weeks,
        questId: dayQuest.questId,
        completions: input.completions,
        today: input.today,
      }),
      amount: amountView(dayQuest, input.date, input.amounts ?? []),
    };
  });
  const byStatus = (status: QuestDayStatus) =>
    groupByAnchor(quests.filter((quest) => quest.status === status));
  const rescue =
    access === "today"
      ? quests
          .filter((quest) => quest.status === "todo")
          .filter((quest) =>
            rescueStartsOn(input, input.completions, programQuestOf(input.quests, quest.questId), input.date),
          )
          .map((quest) => quest.questId)
      : [];

  return {
    date: input.date,
    dayNumber: access === "outside" ? null : programDayNumber(input.program.startDate, input.date),
    access,
    difficult: isDifficultDay(input.energy),
    fullDay: quests.length > 0 && quests.every((quest) => quest.status === "done"),
    todo: byStatus("todo"),
    done: byStatus("done"),
    skipped: byStatus("skipped"),
    rescue,
  };
}
