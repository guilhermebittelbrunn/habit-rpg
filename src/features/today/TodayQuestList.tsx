import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { AnchorGroup, BoardQuest, LocalDate, QuestId } from "@/engine/types";
import { questScene, questSceneFocus } from "@/features/illustrations/scenes";
import { ChainCard } from "@/ui/components/ChainCard";
import { QuestCard } from "@/ui/components/QuestCard";
import type {
  QuestCardAmount,
  QuestCardCheck,
  QuestCardLongPress,
  QuestCardOpen,
} from "@/ui/components/QuestControls";
import type { Celebration } from "./useCompletionFeedback";
import type { QuestActions } from "./useQuestActions";
import { useQuestText } from "./useQuestText";

export interface TodayQuestListProps {
  groups: readonly AnchorGroup[];
  editable: boolean;
  actions: Pick<
    QuestActions,
    "pendingQuestId" | "isSaving" | "undo" | "unskip" | "addAmount" | "removeAmount"
  >;
  date: LocalDate;
  celebrating: Celebration | null;
  onComplete(questId: QuestId): void;
  /** Opens the skip sheet. */
  onSkip(questId: QuestId): void;
  /** Opens the quest screen. */
  onOpen(questId: QuestId): void;
}

/** Quests of one tab: a scene card for a lone quest, a chain card for quests sharing an anchor. */
export function TodayQuestList({
  groups,
  editable,
  actions,
  date,
  celebrating,
  onComplete,
  onSkip,
  onOpen,
}: TodayQuestListProps) {
  const { t } = useTranslation();
  // The save only knows the quest, so the list remembers which of the two buttons shows the spinner.
  const [amountTap, setAmountTap] = useState<"add" | "remove">("add");
  const text = useQuestText();

  const isCelebrating = (quest: BoardQuest) => celebrating?.questId === quest.questId;
  const canEdit = (quest: BoardQuest) => editable && quest.editable;

  function questCheck(quest: BoardQuest): QuestCardCheck | undefined {
    if (!canEdit(quest)) return undefined;
    const name = text.name(quest);
    if (isCelebrating(quest)) {
      return {
        kind: "undo",
        accessibilityLabel: t("today.quest.undoA11y", { quest: name }),
        loading: false,
        disabled: true,
        onPress: () => undefined,
      };
    }
    // A quest done in steps has the add and remove buttons in the place of its check while it is to do.
    if (quest.amount !== null && quest.status === "todo") return undefined;
    const loading = actions.pendingQuestId === quest.questId;
    const disabled = actions.isSaving;
    if (quest.status === "done") {
      return {
        kind: "undo",
        accessibilityLabel: t("today.quest.undoA11y", { quest: name }),
        loading,
        disabled,
        onPress: () => actions.undo(quest.questId, date),
      };
    }
    if (quest.status === "skipped") {
      return {
        kind: "unskip",
        accessibilityLabel: t("today.quest.unskipA11y", { quest: name }),
        loading,
        disabled,
        onPress: () => actions.unskip(quest.questId, date),
      };
    }
    return {
      kind: "complete",
      accessibilityLabel: t("today.quest.completeA11y", { quest: name }),
      loading,
      disabled,
      onPress: () => onComplete(quest.questId),
    };
  }

  function questAmount(quest: BoardQuest): QuestCardAmount | undefined {
    if (quest.amount === null) return undefined;
    const progress = quest.amount.progress;
    const step = text.amountStep(quest);
    if (!canEdit(quest) || quest.status !== "todo" || isCelebrating(quest) || step === null)
      return { progress };
    const name = text.name(quest);
    const pending = actions.pendingQuestId === quest.questId;
    const disabled = actions.isSaving;
    return {
      progress,
      add: {
        label: t("today.quest.amountAdd", { step }),
        accessibilityLabel: t("today.quest.amountAddA11y", { step, quest: name }),
        loading: pending && amountTap === "add",
        disabled,
        onPress: () => {
          setAmountTap("add");
          void actions.addAmount(quest.questId, date);
        },
      },
      remove:
        quest.amount.amount > 0
          ? {
              accessibilityLabel: t("today.quest.amountRemoveA11y", { step, quest: name }),
              loading: pending && amountTap === "remove",
              disabled,
              onPress: () => {
                setAmountTap("remove");
                void actions.removeAmount(quest.questId, date);
              },
            }
          : undefined,
    };
  }

  function questLongPress(quest: BoardQuest): QuestCardLongPress | undefined {
    if (!canEdit(quest) || quest.status !== "todo" || isCelebrating(quest)) return undefined;
    return {
      accessibilityLabel: t("today.quest.skipA11y", { quest: text.name(quest) }),
      accessibilityHint: t("today.quest.skipHint"),
      onLongPress: () => {
        if (!actions.isSaving) onSkip(quest.questId);
      },
    };
  }

  // The quest screen writes with its own lock, so it stays closed while this list is saving.
  function questOpen(quest: BoardQuest): QuestCardOpen | undefined {
    if (actions.isSaving) return undefined;
    return {
      accessibilityHint: t(questLongPress(quest) ? "today.quest.openSkipHint" : "today.quest.openHint"),
      onPress: () => onOpen(quest.questId),
    };
  }

  const shownState = (quest: BoardQuest) => (isCelebrating(quest) ? "done" : quest.status);
  const celebrateLabel = (quest: BoardQuest) =>
    celebrating && isCelebrating(quest) ? t("today.quest.xpGain", { xp: celebrating.xp }) : undefined;

  return (
    <>
      {groups.map((group) => {
        const [only] = group.quests;
        if (group.quests.length === 1 && only) {
          return (
            <QuestCard
              key={group.anchor}
              scene={questScene(only.questId)}
              sceneFocus={questSceneFocus(only.questId)}
              name={text.name(only)}
              sentence={text.sentence(only)}
              meta={text.meta(only)}
              streak={text.streak(only)}
              state={shownState(only)}
              check={questCheck(only)}
              longPress={questLongPress(only)}
              open={questOpen(only)}
              celebrate={celebrateLabel(only)}
              amount={questAmount(only)}
            />
          );
        }
        return (
          <ChainCard
            key={group.anchor}
            title={t("today.chain.title", { anchor: t(`ifThen.anchors.${group.anchor}`) })}
            items={group.quests.map((quest) => ({
              key: quest.questId,
              name: text.name(quest),
              meta: text.meta(quest),
              state: shownState(quest),
              scene: questScene(quest.questId),
              sceneFocus: questSceneFocus(quest.questId),
              check: questCheck(quest),
              longPress: questLongPress(quest),
              open: questOpen(quest),
              celebrate: celebrateLabel(quest),
              amount: questAmount(quest),
            }))}
          />
        );
      })}
    </>
  );
}
