import { useTranslation } from "react-i18next";
import { DAYS_PER_WEEK, MINIMAL_VERSION_WEEKS } from "@/engine/constants";
import type { BoardQuest } from "@/engine/types";
import { usePlanText } from "../onboarding/usePlanText";
import { useGoalText } from "./useGoalText";

export interface QuestStatusText {
  label: string;
  tone: "success" | "muted";
}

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
  status(quest: BoardQuest): QuestStatusText | undefined;
  /** "3× a week" for quests that do not happen every day; null for daily ones. */
  frequency(quest: BoardQuest): string | null;
  /** Mono line of the card: goal of the day, half XP on a difficult day, weekly frequency and the day's status. */
  meta(quest: BoardQuest): string[];
  /** The minimal version in words; every catalog quest has one in the dictionary. */
  minimal(quest: BoardQuest): string;
}

function isPresent<T>(value: T | null | undefined): value is T {
  return value != null;
}

export function useQuestText(): QuestText {
  const { t } = useTranslation();
  const planText = usePlanText();
  const goalText = useGoalText();

  const minimal = (quest: BoardQuest): string => t(`quests.${quest.questId}.minimal`);

  const goal = (quest: BoardQuest): string | null => {
    if (quest.minimalPhase || quest.difficultMinimal) {
      return t("today.quest.minimal", { minimal: minimal(quest) });
    }
    const value = quest.dayGoal === null ? null : goalText(quest.goalDisplay, quest.dayGoal);
    return value === null ? null : t("today.quest.goal", { goal: value });
  };

  const status = (quest: BoardQuest): QuestStatusText | undefined => {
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
  };

  const halfXp = (quest: BoardQuest): string | null =>
    quest.difficultMinimal && quest.status === "todo" ? t("today.quest.halfXp") : null;

  const frequency = (quest: BoardQuest): string | null =>
    quest.frequency < DAYS_PER_WEEK ? t("today.quest.frequency", { count: quest.frequency }) : null;

  return {
    name: (quest) => planText.questName(quest.questId),
    sentence: (quest) =>
      planText.anchorSentence(
        quest.questId,
        quest.anchor,
        quest.goalDisplay.kind === "clock" ? quest.dayGoal : null,
      ),
    goal,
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
    status,
    frequency,
    meta: (quest) => [goal(quest), halfXp(quest), frequency(quest), status(quest)?.label].filter(isPresent),
    minimal,
  };
}
