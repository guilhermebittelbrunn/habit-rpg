import { useTranslation } from "react-i18next";
import { RECENT_QUEST_DAYS } from "@/engine/constants";
import type {
  BoardQuest,
  CalendarMonth,
  CalendarMonthDay,
  GoalDisplay,
  LocalDate,
  QuestId,
  QuestWeekGoal,
  QuestWeekProgress,
  SessionEntry,
  SessionGoal,
} from "@/engine/types";
import { calendarDate } from "../insight/useInsightText";
import { useGoalText } from "../today/useGoalText";
import type { RelativeDay } from "../today/useSelectedDate";

const DAY_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const WEEKDAY_FORMAT: Intl.DateTimeFormatOptions = { weekday: "narrow" };
const MONTH_FORMAT: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
const SESSION_DISPLAY: GoalDisplay = { kind: "session" };

export interface QuestDetailText {
  /** "Today", "Yesterday", "Tomorrow" or the short date. */
  dayLabel(relative: RelativeDay | null, date: LocalDate): string;
  /** The minimal version when the day asks for it, else the formatted goal, or "Yes or no". */
  dayValue(quest: BoardQuest): string;
  weekLabel(week: QuestWeekProgress): string;
  weekValue(week: QuestWeekProgress): string;
  weekA11y(week: QuestWeekProgress): string;
  /** "Earned" once the quest is done, "Worth" before. */
  xpLabel(quest: BoardQuest): string;
  xpValue(xp: number): string;
  /** Narrow weekday of each date. */
  weekdays(dates: readonly LocalDate[]): string[];
  recentA11y(done: number, missed: number): string;
  monthTitle(month: CalendarMonth): string;
  monthRowA11y(row: readonly (CalendarMonthDay | null)[]): string;
  weekGoalLabel(week: QuestWeekGoal): string;
  weekGoalValue(questId: QuestId, display: GoalDisplay, week: QuestWeekGoal): string;
  weekGoalA11y(questId: QuestId, display: GoalDisplay, week: QuestWeekGoal): string;
  /** "15 min at 4.5 km/h (≈ 1.1 km)". */
  sessionGoal(goal: SessionGoal): string;
  /** A logged session: time and speed with the distance, or the distance alone. */
  sessionEntry(entry: SessionEntry): string;
}

function isDay(cell: CalendarMonthDay | null): cell is CalendarMonthDay {
  return cell !== null;
}

export function useQuestDetailText(): QuestDetailText {
  const { t } = useTranslation();
  const goalText = useGoalText();

  const shortDate = (date: LocalDate) =>
    t("quest.detail.day.date", { date: calendarDate(date), formatParams: { date: DAY_FORMAT } });

  const minimal = (questId: QuestId) => t(`quests.${questId}.minimal`);

  /**
   * Goal of a week: the minimal version in words in the minimal phase (a session keeps its time and speed); null
   * for yes/no quests.
   */
  const weekGoal = (questId: QuestId, display: GoalDisplay, week: QuestWeekGoal): string | null => {
    if (week.session !== null) return goalText(display, week.session.minutes, week.session);
    if (week.minimalPhase) return minimal(questId);
    return week.goal === null ? null : goalText(display, week.goal);
  };

  const sessionGoal = (goal: SessionGoal) => goalText(SESSION_DISPLAY, goal.minutes, goal) ?? "";

  const frequency = (week: QuestWeekGoal) => t("quest.history.frequency", { count: week.frequency });

  return {
    dayLabel: (relative, date) => (relative ? t(`quest.detail.day.${relative}`) : shortDate(date)),
    dayValue: (quest) => {
      const session =
        quest.session === null ? null : goalText(quest.goalDisplay, quest.session.minutes, quest.session);
      if (session !== null) return session;
      if (quest.minimalPhase || quest.difficultMinimal) return minimal(quest.questId);
      const goal = quest.dayGoal === null ? null : goalText(quest.goalDisplay, quest.dayGoal);
      return goal ?? t("quest.detail.checkGoal");
    },
    weekLabel: (week) => t("quest.detail.week", { week: week.weekNumber }),
    weekValue: (week) => t("quest.detail.weekValue", { done: week.done, scheduled: week.scheduled }),
    weekA11y: (week) =>
      t("quest.detail.weekA11y", { week: week.weekNumber, done: week.done, scheduled: week.scheduled }),
    xpLabel: (quest) => t(quest.status === "done" ? "quest.detail.xpEarned" : "quest.detail.xpWorth"),
    xpValue: (xp) => t("quest.detail.xpValue", { xp }),
    weekdays: (dates) =>
      dates.map((date) =>
        t("quest.detail.weekday", { date: calendarDate(date), formatParams: { date: WEEKDAY_FORMAT } }),
      ),
    recentA11y: (done, missed) => t("quest.detail.recentA11y", { days: RECENT_QUEST_DAYS, done, missed }),
    monthTitle: (month) =>
      t("quest.history.month", {
        date: calendarDate(`${month.month}-01`),
        formatParams: { date: MONTH_FORMAT },
      }),
    monthRowA11y: (row) => {
      const days = row.filter(isDay);
      const first = days[0];
      const last = days[days.length - 1];
      return t("quest.history.rowA11y", {
        from: first ? shortDate(first.date) : "",
        to: last ? shortDate(last.date) : "",
        done: days.filter((day) => day.status === "done").length,
        missed: days.filter((day) => day.status === "missed").length,
      });
    },
    weekGoalLabel: (week) =>
      t(week.inProgress ? "quest.history.weekRowInProgress" : "quest.history.weekRow", {
        week: week.weekNumber,
      }),
    weekGoalValue: (questId, display, week) => {
      const goal = weekGoal(questId, display, week);
      const counts = { frequency: frequency(week), done: week.done, scheduled: week.scheduled };
      return goal === null
        ? t("quest.history.weekGoalNoValue", counts)
        : t("quest.history.weekGoal", { goal, ...counts });
    },
    weekGoalA11y: (questId, display, week) => {
      const goal = weekGoal(questId, display, week);
      return t(week.inProgress ? "quest.history.weekA11yInProgress" : "quest.history.weekA11y", {
        week: week.weekNumber,
        goal:
          goal === null
            ? frequency(week)
            : t("quest.history.goalWithFrequency", { goal, frequency: frequency(week) }),
        done: week.done,
        scheduled: week.scheduled,
      });
    },
    sessionGoal,
    sessionEntry: (entry) =>
      entry.kind === "distance"
        ? t("quest.session.distanceOnly", { distance: entry.distanceKm })
        : sessionGoal({ minutes: entry.minutes, speedKmh: entry.speedKmh }),
  };
}
