import { buildDayBoard, type DayBoardInput } from "../progression/board";
import { isMinimalPhase, type ProgramState, programQuestOf, validateProgramState } from "../progression/day";
import { weekSession } from "../progression/ramp";
import { questWeekRate } from "../progression/rates";
import { sessionLogView } from "../progression/session";
import { catalogQuest, validateLocalDate } from "../progression/validate";
import {
  isInProgram,
  isQuestLiveOn,
  lastWeekNumber,
  programWeekOf,
  weekDates,
  weekInForce,
  weekLastDay,
} from "../progression/weeks";
import type {
  CompletionRecord,
  QuestDetail,
  QuestHistory,
  QuestId,
  QuestWeekGoal,
  QuestWeekProgress,
  SessionRecord,
} from "../types";
import { questStreak } from "../xp/streaks";
import { completionXp } from "../xp/xp";
import { calendarMonths, questCalendar, recentQuestDays } from "./calendar";
import { type InsightInput, questRate } from "./rates";

export interface QuestDetailInput extends DayBoardInput {
  questId: QuestId;
  /** Completions of this quest before `date`, in every program. */
  priorCompletions: number;
  /** Sessions recorded on `date`. */
  sessions?: readonly SessionRecord[];
}

export interface QuestHistoryInput extends InsightInput {
  questId: QuestId;
}

function weekProgress(
  state: ProgramState,
  questId: QuestId,
  weekNumber: number,
  completions: readonly CompletionRecord[],
): QuestWeekProgress | null {
  const plan = weekInForce(state.weeks, weekNumber);
  const item = plan?.items.find((candidate) => candidate.questId === questId);
  if (!plan || !item) return null;
  // A week without its review runs on the latest plan, but its days are the asked week's.
  const { done, scheduled } = questWeekRate(state.program, { ...plan, weekNumber }, item, completions);
  return { weekNumber, done, scheduled };
}

/** What the quest screen shows for one day: the quest as the day's board has it, its week, XP and last days. */
export function questDetail(input: QuestDetailInput): QuestDetail {
  validateProgramState(input);
  validateLocalDate(input.date);
  validateLocalDate(input.today);
  programQuestOf(input.quests, input.questId);

  const board = buildDayBoard(input);
  const day =
    [...board.todo, ...board.done, ...board.skipped]
      .flatMap((group) => group.quests)
      .find((quest) => quest.questId === input.questId) ?? null;
  const calendar = questCalendar(input);
  const recent = recentQuestDays(calendar, input.program, input.date);
  const xp = day
    ? completionXp({
        questId: input.questId,
        date: input.date,
        minimal: day.status === "done" ? day.doneMinimal : day.difficultMinimal,
        minimalPhase: day.minimalPhase,
        priorCompletions: input.priorCompletions,
      }).reduce((sum, entry) => sum + entry.amount, 0)
    : null;

  return {
    questId: input.questId,
    access: board.access,
    day,
    week: isInProgram(input.program, input.date)
      ? weekProgress(
          input,
          input.questId,
          programWeekOf(input.program.startDate, input.date),
          input.completions,
        )
      : null,
    xp,
    recent,
    recentDone: recent.filter((entry) => entry.status === "done").length,
    recentMissed: recent.filter((entry) => entry.status === "missed").length,
    sessionLog: sessionLogView(day, input.date, input.sessions ?? []),
  };
}

function questWeekGoals(input: QuestHistoryInput): QuestWeekGoal[] {
  const { program } = input;
  if (input.today < program.startDate) return [];
  const quest = programQuestOf(input.quests, input.questId);
  const first = programWeekOf(program.startDate, quest.startDate);
  const last = Math.min(programWeekOf(program.startDate, input.today), lastWeekNumber(program));
  const goals: QuestWeekGoal[] = [];
  for (let weekNumber = first; weekNumber <= last; weekNumber += 1) {
    if (!weekDates(program, weekNumber).some((date) => isQuestLiveOn(quest, date))) continue;
    const item = weekInForce(input.weeks, weekNumber)?.items.find(
      (candidate) => candidate.questId === input.questId,
    );
    const progress = weekProgress(input, input.questId, weekNumber, input.completions);
    if (!item || !progress) continue;
    const minimalPhase = isMinimalPhase(input, { item, quest, weekNumber });
    goals.push({
      weekNumber,
      goal: item.goal,
      frequency: item.frequency,
      minimalPhase,
      session: weekSession(
        quest.goal,
        item.rampSteps,
        minimalPhase,
        catalogQuest(item.questId).minimalVersion,
      ),
      done: progress.done,
      scheduled: progress.scheduled,
      inProgress: weekLastDay(program, weekNumber) >= input.today,
    });
  }
  return goals;
}

/** The quest's whole program: its calendar by month, the rate of the closed days, its streak and each week's goal. */
export function questHistory(input: QuestHistoryInput): QuestHistory {
  const calendar = questCalendar(input);
  return {
    questId: input.questId,
    calendar,
    months: calendarMonths(calendar, input.program),
    rate: questRate(input),
    streak: questStreak(input),
    weeks: questWeekGoals(input),
  };
}
