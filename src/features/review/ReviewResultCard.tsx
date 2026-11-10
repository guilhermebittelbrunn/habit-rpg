import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { QuestDecision, QuestId, ReviewCard, ReviewOutcome } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { Chip } from "@/ui/components/Chip";
import { colors, space } from "@/ui/tokens";
import type { ReviewText } from "./useReviewText";

export interface ReviewResultCardProps {
  card: ReviewCard;
  text: ReviewText;
  graduationXp: number;
  decision: QuestDecision;
  /** Swap options still free for this quest; the others were taken elsewhere in the review. */
  freeSwaps: readonly QuestId[];
  disabled: boolean;
  onDecide(decision: QuestDecision): void;
}

const OUTCOME_COLORS: Record<ReviewOutcome, string> = {
  graduate: colors.gold,
  advance: colors.success,
  hold: colors.textMuted,
  step_back: colors.accent,
  finished: colors.textMuted,
};

function sameDecision(a: QuestDecision, b: QuestDecision): boolean {
  if (a.kind === "swap" && b.kind === "swap") return a.to === b.to;
  return a.kind === b.kind;
}

export function ReviewResultCard({
  card,
  text,
  graduationXp,
  decision,
  freeSwaps,
  disabled,
  onDecide,
}: ReviewResultCardProps) {
  const { t } = useTranslation();
  const name = text.questName(card.questId);
  const leavesPlan = decision.kind !== "keep";
  const next = leavesPlan ? null : text.next(card);
  const hold = leavesPlan ? null : text.hold(card);
  const hasChoices = card.askToChange || card.swapOptions.length > 0;

  const options: { decision: QuestDecision; label: string; taken: boolean }[] = [
    { decision: { kind: "keep" }, label: t("review.ask.keep"), taken: false },
    ...(card.askToChange
      ? [
          { decision: { kind: "pause" } as const, label: t("review.ask.pause"), taken: false },
          { decision: { kind: "remove" } as const, label: t("review.ask.remove"), taken: false },
        ]
      : []),
    ...card.swapOptions.map((to) => ({
      decision: { kind: "swap", to } as const,
      label: freeSwaps.includes(to)
        ? t("review.swap.to", { quest: text.questName(to) })
        : t("review.swap.toTaken", { quest: text.questName(to) }),
      taken: !freeSwaps.includes(to),
    })),
  ];

  return (
    <Card>
      <View style={styles.header}>
        <AppText variant="heading" style={styles.name}>
          {name}
        </AppText>
        <AppText variant="label" style={{ color: OUTCOME_COLORS[card.outcome] }}>
          {text.outcome(card)}
        </AppText>
      </View>
      <AppText variant="bodyStrong">{text.rate(card.done, card.scheduled)}</AppText>
      {card.outcome === "graduate" ? (
        <AppText style={styles.graduated}>{t("review.result.graduated", { xp: graduationXp })}</AppText>
      ) : null}
      {card.outcome === "finished" ? <AppText tone="muted">{t("review.finishedNote")}</AppText> : null}
      {card.outcome !== "graduate" && card.outcome !== "finished" ? (
        <>
          <AppText tone="muted">{text.now(card)}</AppText>
          {next ? <AppText>{next}</AppText> : null}
        </>
      ) : null}
      {hold ? <AppText tone="muted">{hold}</AppText> : null}
      {hasChoices ? (
        <>
          <AppText variant="bodyStrong">{card.askToChange ? text.askTitle() : text.swapTitle()}</AppText>
          <View
            style={styles.chips}
            accessibilityRole="radiogroup"
            accessibilityLabel={t("review.swap.groupA11y", { quest: name })}
          >
            {options.map((option) => (
              <Chip
                key={option.decision.kind === "swap" ? `swap-${option.decision.to}` : option.decision.kind}
                label={option.label}
                selected={sameDecision(option.decision, decision)}
                disabled={disabled || option.taken}
                accessibilityRole="radio"
                accessibilityLabel={t("review.swap.choiceA11y", { choice: option.label, quest: name })}
                onPress={() => onDecide(option.decision)}
              />
            ))}
          </View>
        </>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2] },
  name: { flexShrink: 1 },
  graduated: { color: colors.gold },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
