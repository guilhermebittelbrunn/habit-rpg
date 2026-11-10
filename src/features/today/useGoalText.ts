import { useTranslation } from "react-i18next";
import { formatClock } from "@/engine/calendar";
import type { GoalDisplay } from "@/engine/types";

/** A goal value in the quest's unit: a time, steps or an amount; null for yes/no quests. */
export type GoalText = (display: GoalDisplay, value: number) => string | null;

export function useGoalText(): GoalText {
  const { t } = useTranslation();

  return (display, value) => {
    switch (display.kind) {
      case "check":
        return null;
      case "clock":
        return t("today.goal.clock", { time: formatClock(value) });
      case "steps":
        return t("today.goal.steps", { count: value });
      case "amount": {
        const amount = t(`today.goal.units.${display.unit}`, { count: value });
        return display.limit ? t("today.goal.limit", { value: amount }) : amount;
      }
    }
  };
}
