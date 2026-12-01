import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { AUTOMATICITY_MAX, AUTOMATICITY_MIN, LIKING_MAX, LIKING_MIN } from "@/engine/constants";
import type { QuestDecision, QuestNotes, ReviewCard, ReviewOutcome } from "@/engine/types";
import { AppText, Card, colors, ScaleSelector, SceneStrip, space } from "@/ui";
import { questScene, questSceneFocus } from "../illustrations/scenes";
import type { ShadowLine } from "../shadows/useShadowText";
import type { ReviewText } from "./useReviewText";

export interface ReviewQuestCardProps {
  card: ReviewCard;
  text: ReviewText;
  graduationXp: number;
  decision: QuestDecision;
  notes: QuestNotes;
  /** The vice shadow's stage change in the week; null without one. */
  shadowLine: ShadowLine | null;
  disabled: boolean;
  onNote(field: keyof QuestNotes, value: number): void;
}

const OUTCOME_COLORS: Record<ReviewOutcome, string> = {
  graduate: colors.gold,
  advance: colors.success,
  hold: colors.textMuted,
  step_back: colors.accent,
  finished: colors.textMuted,
};

/** One quest of the weekly review: its week, what happens next, the decision taken and the two ratings. */
export function ReviewQuestCard({
  card,
  text,
  graduationXp,
  decision,
  notes,
  shadowLine,
  disabled,
  onNote,
}: ReviewQuestCardProps) {
  const { t } = useTranslation();
  const name = text.questName(card.questId);
  const leavesPlan = decision.kind !== "keep";
  const next = leavesPlan ? null : text.next(card);
  const hold = leavesPlan ? null : text.hold(card);
  const raised = leavesPlan ? null : text.raised(card);
  const finished = card.outcome === "finished";

  return (
    <Card style={styles.card}>
      <SceneStrip source={questScene(card.questId)} focus={questSceneFocus(card.questId)}>
        <AppText variant="heading" numberOfLines={2}>
          {name}
        </AppText>
        <AppText variant="smallStrong">{text.rate(card.done, card.scheduled)}</AppText>
      </SceneStrip>
      <View style={styles.body}>
        <AppText variant="label" style={[styles.upper, { color: OUTCOME_COLORS[card.outcome] }]}>
          {text.outcome(card)}
        </AppText>
        {raised ? <AppText style={styles.raised}>{raised}</AppText> : null}
        {card.outcome === "graduate" ? (
          <AppText style={styles.graduated}>{t("review.result.graduated", { xp: graduationXp })}</AppText>
        ) : null}
        {finished ? <AppText tone="muted">{t("review.finishedNote")}</AppText> : null}
        {card.outcome !== "graduate" && !finished ? (
          <>
            <AppText tone="muted">{text.now(card)}</AppText>
            {next ? <AppText>{next}</AppText> : null}
          </>
        ) : null}
        {hold ? <AppText tone="muted">{hold}</AppText> : null}
        {shadowLine ? (
          <AppText tone={shadowLine.weaker ? "default" : "muted"} style={shadowLine.weaker && styles.weaker}>
            {shadowLine.text}
          </AppText>
        ) : null}
        {leavesPlan ? (
          <AppText variant="bodyStrong" tone="accent">
            {t("review.card.choice", { choice: text.choice(decision) })}
          </AppText>
        ) : null}
        {finished ? null : (
          <View style={styles.ratings}>
            <AppText variant="bodyStrong">{t("review.automaticity.question")}</AppText>
            <ScaleSelector
              min={AUTOMATICITY_MIN}
              max={AUTOMATICITY_MAX}
              value={notes.automaticity}
              minLabel={t("review.automaticity.min", { value: AUTOMATICITY_MIN })}
              maxLabel={t("review.automaticity.max", { value: AUTOMATICITY_MAX })}
              optionLabel={(value) =>
                t("review.automaticity.optionA11y", { value, max: AUTOMATICITY_MAX, quest: name })
              }
              disabled={disabled}
              onSelect={(value) => onNote("automaticity", value)}
            />
            <AppText variant="bodyStrong" style={styles.question}>
              {t("review.liking.question")}
            </AppText>
            <ScaleSelector
              min={LIKING_MIN}
              max={LIKING_MAX}
              value={notes.liking}
              minLabel={t("review.liking.min", { value: LIKING_MIN })}
              maxLabel={t("review.liking.max", { value: LIKING_MAX })}
              optionLabel={(value) => t("review.liking.optionA11y", { value, max: LIKING_MAX, quest: name })}
              disabled={disabled}
              onSelect={(value) => onNote("liking", value)}
            />
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, gap: 0, overflow: "hidden" },
  body: { gap: space[2], paddingHorizontal: space[4], paddingTop: space[4], paddingBottom: space[4] },
  upper: { textTransform: "uppercase" },
  graduated: { color: colors.gold },
  raised: { color: colors.success },
  weaker: { color: colors.success },
  ratings: {
    gap: space[3],
    marginTop: space[2],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  question: { marginTop: space[2] },
});
