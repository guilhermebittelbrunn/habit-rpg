import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { DecisionPrompt } from "@/engine/progression";
import type { QuestDecision, QuestId } from "@/engine/types";
import { AppText, Button, DECISION_THUMB_SIZE, OptionRow, SceneThumb, Sheet, space } from "@/ui";
import { questScene, questSceneFocus } from "../illustrations/scenes";
import type { ReviewText } from "./useReviewText";

export interface DecisionSheetProps {
  /** null keeps the sheet closed. */
  prompt: DecisionPrompt | null;
  text: ReviewText;
  decision: QuestDecision;
  /** Every alternative the review offers for the quest. */
  swapOptions: readonly QuestId[];
  /** The alternatives no other choice of this review has taken yet. */
  freeSwaps: readonly QuestId[];
  onDecide(decision: QuestDecision): void;
  onClose(): void;
}

interface SheetOption {
  decision: QuestDecision;
  label: string;
  description: string;
  disabled?: boolean;
  tone?: "danger";
}

function sameDecision(a: QuestDecision, b: QuestDecision): boolean {
  if (a.kind === "swap" && b.kind === "swap") return a.to === b.to;
  return a.kind === b.kind;
}

function optionKey(decision: QuestDecision): string {
  return decision.kind === "swap" ? `swap-${decision.to}` : decision.kind;
}

/** What to do with a quest the review asks about. Choosing decides and closes; nothing is saved until confirm. */
export function DecisionSheet({
  prompt,
  text,
  decision,
  swapOptions,
  freeSwaps,
  onDecide,
  onClose,
}: DecisionSheetProps) {
  const { t } = useTranslation();
  const quest = prompt ? text.questName(prompt.questId) : "";

  function options(reason: DecisionPrompt["reason"]): SheetOption[] {
    const swaps = swapOptions.map((to): SheetOption => {
      const free = freeSwaps.includes(to);
      return {
        decision: { kind: "swap", to },
        label: text.choice({ kind: "swap", to }),
        description: free ? t("review.decisionSheet.swapDetail") : t("review.decisionSheet.swapTaken"),
        disabled: !free,
      };
    });
    if (reason === "low_liking") return swaps;
    return [
      {
        decision: { kind: "pause" },
        label: t("review.decisionSheet.pause"),
        description: t("review.decisionSheet.pauseDetail"),
      },
      ...swaps,
      {
        decision: { kind: "remove" },
        label: t("review.decisionSheet.remove"),
        description: t("review.decisionSheet.removeDetail"),
        tone: "danger",
      },
    ];
  }

  return (
    <Sheet
      visible={prompt !== null}
      accessibilityLabel={t("review.decisionSheet.a11y", { quest })}
      onClose={onClose}
    >
      {prompt ? (
        <>
          <View style={styles.header}>
            <SceneThumb
              source={questScene(prompt.questId)}
              focus={questSceneFocus(prompt.questId)}
              size={DECISION_THUMB_SIZE}
            />
            <View style={styles.titles}>
              <AppText variant="label" tone="accent" style={styles.upper}>
                {text.decisionEyebrow(prompt.reason)}
              </AppText>
              <AppText variant="title" accessibilityRole="header">
                {t("review.decisionSheet.title", { quest })}
              </AppText>
            </View>
          </View>
          <AppText tone="muted">{text.decisionBody(prompt.reason)}</AppText>
          <View style={styles.options} accessibilityRole="radiogroup">
            {options(prompt.reason).map((option) => (
              <OptionRow
                key={optionKey(option.decision)}
                label={option.label}
                description={option.description}
                tone={option.tone}
                selected={sameDecision(option.decision, decision)}
                disabled={option.disabled}
                accessibilityLabel={t("review.swap.choiceA11y", { choice: option.label, quest })}
                onPress={() => onDecide(option.decision)}
              />
            ))}
          </View>
          <Button
            variant="ghost"
            label={t("review.decisionSheet.keep")}
            onPress={() => onDecide({ kind: "keep" })}
          />
        </>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: space[3] },
  titles: { flex: 1, minWidth: 0, gap: space[1] },
  upper: { textTransform: "uppercase" },
  options: { gap: space[2] },
});
