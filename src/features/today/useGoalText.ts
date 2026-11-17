import { useTranslation } from "react-i18next";
import { formatClock } from "@/engine/calendar";
import { sessionDistanceKm } from "@/engine/planner";
import type { GoalDisplay, SessionGoal } from "@/engine/types";

/**
 * A goal value in the quest's unit: a time, steps, an amount or a session of time and speed; null for yes/no
 * quests. A session needs `session`; without it, `value` reads as its minutes.
 */
export type GoalText = (display: GoalDisplay, value: number, session?: SessionGoal | null) => string | null;

export function useGoalText(): GoalText {
  const { t } = useTranslation();

  return (display, value, session) => {
    switch (display.kind) {
      case "check":
        return null;
      case "clock":
        return t("today.goal.clock", { time: formatClock(value) });
      case "steps":
        return t("today.goal.steps", { count: value });
      case "session":
        return session
          ? t("today.goal.session", {
              minutes: session.minutes,
              speed: session.speedKmh,
              distance: sessionDistanceKm(session),
            })
          : t("today.goal.units.minutes", { count: value });
      case "amount": {
        const amount = t(`today.goal.units.${display.unit}`, { count: value });
        return display.limit ? t("today.goal.limit", { value: amount }) : amount;
      }
    }
  };
}
