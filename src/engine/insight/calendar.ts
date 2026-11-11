import { addDays, weekdayOf } from "../calendar";
import { DAYS_PER_WEEK, MONTH_FIRST_WEEKDAY, RECENT_QUEST_DAYS } from "../constants";
import { isDoneOn, programQuestOf, scheduledOn, validateProgramState } from "../progression/day";
import { validateLocalDate, validateProgram } from "../progression/validate";
import {
  isInProgram,
  isQuestLiveOn,
  lastWeekNumber,
  programDayNumber,
  weekDates,
} from "../progression/weeks";
import type {
  CalendarDayStatus,
  CalendarMonth,
  CalendarMonthDay,
  CalendarWeek,
  LocalDate,
  ProgramInfo,
  ProgramQuest,
  QuestCalendar,
  QuestId,
  RecentQuestDay,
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

const MONTH_LENGTH = "YYYY-MM".length;
const DAY_OF_MONTH_START = "YYYY-MM-".length;
// Any month is at most 31 days long, so 32 days after the 1st always lands in the next month.
const DAYS_TO_NEXT_MONTH = 32;

function statusByDate(calendar: QuestCalendar): Map<LocalDate, CalendarDayStatus> {
  return new Map(calendar.weeks.flatMap((week) => week.days.map((day) => [day.date, day.status] as const)));
}

/** The RECENT_QUEST_DAYS days ending on `until`, oldest first; days outside the program have no status. */
export function recentQuestDays(
  calendar: QuestCalendar,
  program: ProgramInfo,
  until: LocalDate,
): RecentQuestDay[] {
  validateProgram(program);
  validateLocalDate(until);
  const statuses = statusByDate(calendar);
  return Array.from({ length: RECENT_QUEST_DAYS }, (_, index) => {
    const date = addDays(until, index - (RECENT_QUEST_DAYS - 1));
    return { date, status: isInProgram(program, date) ? (statuses.get(date) ?? null) : null };
  });
}

function firstOfMonth(month: string): LocalDate {
  return `${month}-01`;
}

function nextMonth(month: string): string {
  return addDays(firstOfMonth(month), DAYS_TO_NEXT_MONTH).slice(0, MONTH_LENGTH);
}

/**
 * Every month the program touches, as a wall calendar: rows of 7 days from Sunday, with the days of the months
 * around it left empty. Days of the month outside the program have no quest.
 */
export function calendarMonths(calendar: QuestCalendar, program: ProgramInfo): CalendarMonth[] {
  validateProgram(program);
  const statuses = statusByDate(calendar);
  const lastMonth = program.endDate.slice(0, MONTH_LENGTH);
  const months: CalendarMonth[] = [];
  for (let month = program.startDate.slice(0, MONTH_LENGTH); month <= lastMonth; month = nextMonth(month)) {
    const first = firstOfMonth(month);
    const last = addDays(firstOfMonth(nextMonth(month)), -1);
    const firstRowStart = addDays(
      first,
      -((weekdayOf(first) - MONTH_FIRST_WEEKDAY + DAYS_PER_WEEK) % DAYS_PER_WEEK),
    );
    const weeks: (CalendarMonthDay | null)[][] = [];
    for (let rowStart = firstRowStart; rowStart <= last; rowStart = addDays(rowStart, DAYS_PER_WEEK)) {
      weeks.push(
        Array.from({ length: DAYS_PER_WEEK }, (_, offset) => {
          const date = addDays(rowStart, offset);
          if (date.slice(0, MONTH_LENGTH) !== month) return null;
          return {
            date,
            dayOfMonth: Number(date.slice(DAY_OF_MONTH_START)),
            status: statuses.get(date) ?? "off",
          };
        }),
      );
    }
    months.push({ month, firstRowStart, weeks });
  }
  return months;
}
