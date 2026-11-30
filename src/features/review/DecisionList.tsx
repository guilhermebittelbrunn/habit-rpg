import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { DecisionPrompt } from "@/engine/progression";
import type { QuestDecision, QuestId } from "@/engine/types";
import {
  AppText,
  ChevronRightIcon,
  colors,
  DECISION_THUMB_SIZE,
  MIN_TOUCH_SIZE,
  PressableScale,
  radius,
  SceneThumb,
  SectionLabel,
  space,
} from "@/ui";
import { questScene, questSceneFocus } from "../illustrations/scenes";
import type { ReviewText } from "./useReviewText";

export interface DecisionListProps {
  prompts: readonly DecisionPrompt[];
  text: ReviewText;
  decisionOf(questId: QuestId): QuestDecision;
  disabled: boolean;
  onOpen(questId: QuestId): void;
}

/** The scene thumbnail of a decision row is smaller than the one heading the sheet it opens. */
const ROW_THUMB_SIZE = DECISION_THUMB_SIZE - space[4];

/** The quests the review asks about, in one highlighted block; each row opens its own decision sheet. */
export function DecisionList({ prompts, text, decisionOf, disabled, onOpen }: DecisionListProps) {
  const { t } = useTranslation();
  if (prompts.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionLabel tone="accent">{t("review.decisions.label", { count: prompts.length })}</SectionLabel>
      <View style={styles.block}>
        {prompts.map((prompt, index) => {
          const decision = decisionOf(prompt.questId);
          const line = text.decisionLine(prompt);
          const choice =
            decision.kind === "keep" ? null : t("review.card.choice", { choice: text.choice(decision) });
          return (
            <PressableScale
              key={prompt.questId}
              onPress={() => onOpen(prompt.questId)}
              disabled={disabled}
              scaleTo={0.98}
              accessibilityRole="button"
              accessibilityLabel={t("review.decisions.rowA11y", { quest: text.questName(prompt.questId) })}
              accessibilityHint={choice ? `${line} ${choice}` : line}
              accessibilityState={{ disabled }}
              style={[styles.row, index > 0 && styles.divided]}
              pressedStyle={styles.pressed}
            >
              <SceneThumb
                source={questScene(prompt.questId)}
                focus={questSceneFocus(prompt.questId)}
                size={ROW_THUMB_SIZE}
              />
              <View style={styles.text}>
                <AppText>{line}</AppText>
                {choice ? (
                  <AppText variant="smallStrong" tone="accent">
                    {choice}
                  </AppText>
                ) : null}
              </View>
              <ChevronRightIcon color={colors.accent} />
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[2] },
  block: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  row: {
    minHeight: MIN_TOUCH_SIZE + space[4],
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[3],
  },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  pressed: { backgroundColor: colors.raised },
  text: { flex: 1, minWidth: 0, gap: space[1] },
});
