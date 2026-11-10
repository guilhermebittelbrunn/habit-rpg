import { isDoneOn, programQuestOf, scheduledOn, validateProgramState } from "../progression/day";
import { validateLocalDate } from "../progression/validate";
import { isQuestLiveOn, lastWeekNumber, programDayNumber, weekDates } from "../progression/weeks";
import type {
  CalendarDayStatus,
  CalendarWeek,
  LocalDate,
  ProgramQuest,
  QuestCalendar,
  QuestId,
} from "../types";
import type { InsightInput } from "./rates";

export interface QuestCalendarInput extends InsightInput {
  questId: QuestId;
}

// A done day wins over every other state, so a completion stays visible even on a day the plan no longer
// schedules. A skipped day is just not done. A quest that left the plan has no days ahead of it, not even
// future ones.
function statusOf(input: QuestCalendarInput, quest: ProgramQuest, date: LocalDate): CalendarDayStatus {
  if (isDoneOn(input.completions, input.questId, date)) return "done";
  if (quest.status !== "active" && !isQuestLiveOn(quest, date)) return "off";
  if (date > input.today) return "future";
  const scheduled = scheduledOn(input, date).some(({ item }) => item.questId === input.questId);
  if (!scheduled) return "off";
  return date === input.today ? "today" : "missed";
}

/** One row per program week, one cell per day, up to Day 66. */
export function questCalendar(input: QuestCalendarInput): QuestCalendar {
  validateProgramState(input);
  validateLocalDate(input.today);
  const quest = programQuestOf(input.quests, input.questId);
  const { program } = input;

  const weeks: CalendarWeek[] = [];
  for (let weekNumber = 1; weekNumber <= lastWeekNumber(program); weekNumber += 1) {
    const days = weekDates(program, weekNumber).map((date) => ({
      date,
      dayNumber: programDayNumber(program.startDate, date),
      status: statusOf(input, quest, date),
    }));
    weeks.push({
      weekNumber,
      days,
      done: days.filter((day) => day.status === "done").length,
      missed: days.filter((day) => day.status === "missed").length,
    });
  }
  return {
    questId: input.questId,
    weeks,
    done: weeks.reduce((total, week) => total + week.done, 0),
    missed: weeks.reduce((total, week) => total + week.missed, 0),
  };
}
