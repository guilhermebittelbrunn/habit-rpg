import { useTranslation } from "react-i18next";
import { formatClock } from "@/engine/calendar";
import { MINIMAL_VERSION_WEEKS } from "@/engine/constants";
import type { BoardQuest } from "@/engine/types";
import type { QuestCardStatus } from "@/ui/components/QuestCard";
import { usePlanText } from "../onboarding/usePlanText";

export interface QuestText {
  name(quest: BoardQuest): string;
  /** The if-then sentence; sleep quests carry the time the day asks for. */
  sentence(quest: BoardQuest): string;
  /** null for yes/no quests. */
  goal(quest: BoardQuest): string | null;
  /** Shown in weeks 1 to 3, when the minimal version is the goal. */
  caption(quest: BoardQuest): string | null;
  attributes(quest: BoardQuest): string;
  streak(quest: BoardQuest): string;
  status(quest: BoardQuest): QuestCardStatus | undefined;
}

export function useQuestText(): QuestText {
  const { t } = useTranslation();
  const planText = usePlanText();

  function goalValue(quest: BoardQuest, value: number): string | null {
    const display = quest.goalDisplay;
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
  }

  return {
    name: (quest) => planText.questName(quest.questId),
    sentence: (quest) =>
      planText.anchorSentence(
        quest.questId,
        quest.anchor,
        quest.goalDisplay.kind === "clock" ? quest.dayGoal : null,
      ),
    goal: (quest) => {
      if (quest.minimalPhase || quest.difficultMinimal) {
        return t("today.quest.minimal", { minimal: t(`quests.${quest.questId}.minimal`) });
      }
      const value = quest.dayGoal === null ? null : goalValue(quest, quest.dayGoal);
      return value === null ? null : t("today.quest.goal", { goal: value });
    },
    caption: (quest) =>
      quest.minimalPhase
        ? t("today.quest.minimalPhase", { week: quest.questWeek, total: MINIMAL_VERSION_WEEKS })
        : null,
    attributes: (quest) =>
      t("today.quest.attributes", {
        first: t(`attributes.${quest.attributes[0]}`),
        second: t(`attributes.${quest.attributes[1]}`),
      }),
    streak: (quest) => t("today.quest.streak", { count: quest.streak }),
    status: (quest) => {
      if (quest.status === "done") {
        return {
          label: t(quest.doneMinimal ? "today.quest.doneMinimal" : "today.quest.done"),
          tone: "success",
        };
      }
      if (quest.status === "skipped") {
        const label = quest.skipReason
          ? t("today.quest.skipReason", { reason: t(`today.skipReasons.${quest.skipReason}`) })
          : t("today.quest.skippedWithoutReason");
        return { label, tone: "muted" };
      }
      return undefined;
    },
  };
}
