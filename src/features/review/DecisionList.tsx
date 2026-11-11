import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import type { DecisionPrompt } from "@/engine/progression";
import type { QuestDecision, QuestId } from "@/engine/types";
import {
  AppText,
  ChevronRightIcon,
  colors,
  DECISION_DOT_SIZE,
  DISABLED_OPACITY,
  MIN_TOUCH_SIZE,
  OPTION_SELECTED_FILL_OPACITY,
  PRESSED_OPACITY,
  radius,
  space,
  withOpacity,
} from "@/ui";
import type { ReviewText } from "./useReviewText";

export interface DecisionListProps {
  prompts: readonly DecisionPrompt[];
  text: ReviewText;
  decisionOf(questId: QuestId): QuestDecision;
  disabled: boolean;
  onOpen(questId: QuestId): void;
}

/** The quests the review asks about, each opening its own decision sheet. */
export function DecisionList({ prompts, text, decisionOf, disabled, onOpen }: DecisionListProps) {
  const { t } = useTranslation();
  if (prompts.length === 0) return null;

  return (
    <View style={styles.list}>
      <AppText variant="label" tone="accent" style={styles.upper}>
        {t("review.decisions.label", { count: prompts.length })}
      </AppText>
      {prompts.map((prompt) => {
        const decision = decisionOf(prompt.questId);
        const line = text.decisionLine(prompt);
        const choice =
          decision.kind === "keep" ? null : t("review.card.choice", { choice: text.choice(decision) });
        return (
          <Pressable
            key={prompt.questId}
            onPress={() => onOpen(prompt.questId)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={t("review.decisions.rowA11y", { quest: text.questName(prompt.questId) })}
            accessibilityHint={choice ? `${line} ${choice}` : line}
            style={({ pressed }) => [styles.row, pressed && styles.pressed, disabled && styles.disabled]}
          >
            <View style={styles.dot} />
            <View style={styles.text}>
              <AppText>{line}</AppText>
              {choice ? (
                <AppText variant="small" tone="accent">
                  {choice}
                </AppText>
              ) : null}
            </View>
            <ChevronRightIcon color={colors.accent} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[2] },
  upper: { textTransform: "uppercase" },
  row: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[3] + 2,
    paddingVertical: space[3],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: withOpacity(colors.accent, OPTION_SELECTED_FILL_OPACITY),
  },
  dot: {
    width: DECISION_DOT_SIZE,
    height: DECISION_DOT_SIZE,
    borderRadius: DECISION_DOT_SIZE / 2,
    backgroundColor: colors.accent,
  },
  text: { flex: 1, minWidth: 0, gap: space[1] / 2 },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
});
