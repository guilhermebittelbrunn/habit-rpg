import { Redirect, router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { QuestId, QuestNotes } from "@/engine/types";
import { BootLoading } from "@/features/app/BootLoading";
import { DecisionList } from "@/features/review/DecisionList";
import { DecisionSheet } from "@/features/review/DecisionSheet";
import { ReviewBand } from "@/features/review/ReviewBand";
import { ReviewError } from "@/features/review/ReviewError";
import { ReviewQuestCard } from "@/features/review/ReviewQuestCard";
import { SuggestionCard } from "@/features/review/SuggestionCard";
import { useReviewResult } from "@/features/review/useReviewResult";
import { useReviewText } from "@/features/review/useReviewText";
import { useSaveReview } from "@/features/review/useSaveReview";
import { useShadowText } from "@/features/shadows/useShadowText";
import { AppText, Button, REPEAT_PRESS_GUARD_MS, Screen, space } from "@/ui";
import { StatLedger } from "@/ui/components/StatLedger";

const NO_NOTES: QuestNotes = { automaticity: null, liking: null };
const KEEP = { kind: "keep" } as const;
const NO_SWAPS: readonly QuestId[] = [];

export default function WeeklyReviewScreen() {
  const { t } = useTranslation();
  const review = useReviewResult();
  const save = useSaveReview();
  const text = useReviewText();
  const shadowText = useShadowText();
  const [deciding, setDeciding] = useState<QuestId | null>(null);
  const mountedAt = useRef(Date.now());

  if (review.status === "missing") return save.saved ? <BootLoading /> : <Redirect href="/review" />;
  if (review.status === "error") {
    return (
      <ReviewError
        errorCode={review.errorCode}
        onRetry={() => router.dismissTo("/review")}
        onGoToday={review.goToday}
      />
    );
  }

  const { pending, result, cards, choices, totalPercent, prompts } = review;
  const busy = save.isSaving || save.saved;
  const prompt = busy ? null : (prompts.find((candidate) => candidate.questId === deciding) ?? null);
  const promptCard = prompt ? cards.find((card) => card.questId === prompt.questId) : undefined;
  const shadowLineOf = (questId: QuestId) => {
    const change = review.shadowChange(questId);
    return change ? shadowText.reviewLine(change) : null;
  };

  async function confirm() {
    // Confirm sits near the intro's "Start" button; the second tap of a double tap there must not save the review.
    if (Date.now() - mountedAt.current < REPEAT_PRESS_GUARD_MS) return;
    if (await save.confirm()) router.replace("/today");
  }

  return (
    <Screen
      scroll
      backdrop={<ReviewBand />}
      footer={
        <>
          {save.errorCode ? (
            <AppText tone="danger" accessibilityRole="alert">
              {t(`errors.${save.errorCode}`)}
            </AppText>
          ) : null}
          <Button
            label={t("review.result.confirm")}
            loading={save.isSaving}
            disabled={busy}
            onPress={confirm}
          />
        </>
      }
    >
      <View style={styles.heading}>
        <AppText variant="label" tone="accent" style={styles.upper}>
          {t("review.week.eyebrow", { week: pending.weekNumber, total: review.totalWeeks })}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          {t("review.week.title")}
        </AppText>
        <AppText variant="smallStrong" tone="muted">
          {text.range(pending.week.startDate, pending.lastDay)}
        </AppText>
        <AppText tone="muted" style={styles.intro}>
          {t("review.intro")}
        </AppText>
      </View>
      <StatLedger
        stats={[
          { id: "rate", label: t("review.week.rate"), value: text.percentValue(totalPercent) },
          {
            id: "bonus",
            label: t("review.week.bonus"),
            value: text.bonusValue(review.weekXp),
            tone: review.weekXp > 0 ? "gold" : "default",
            detail: review.weekXp > 0 ? undefined : text.noWeekXp(),
          },
        ]}
      />
      {result.nextWeek === null ? <AppText tone="muted">{t("review.result.lastWeek")}</AppText> : null}
      <DecisionList
        prompts={prompts}
        text={text}
        decisionOf={review.decisionOf}
        disabled={busy}
        onOpen={setDeciding}
      />
      {cards.map((card) => (
        <ReviewQuestCard
          key={card.questId}
          card={card}
          text={text}
          graduationXp={review.graduationXp(card.questId)}
          decision={review.decisionOf(card.questId)}
          notes={review.notes[card.questId] ?? NO_NOTES}
          shadowLine={shadowLineOf(card.questId)}
          disabled={busy}
          onNote={(field, value) => review.setNote(card.questId, field, value)}
        />
      ))}
      {review.suggestionStart ? (
        <SuggestionCard
          questName={text.questName(review.suggestionStart.questId)}
          reason={text.suggestionReason(result.quests.some((quest) => quest.outcome === "graduate"))}
          start={text.suggestionStart(review.suggestionStart)}
          accepted={choices.acceptSuggestion}
          available={review.suggestionAvailable}
          disabled={busy}
          onChange={review.setAcceptSuggestion}
        />
      ) : null}
      <DecisionSheet
        prompt={prompt}
        text={text}
        decision={prompt ? review.decisionOf(prompt.questId) : KEEP}
        swapOptions={promptCard?.swapOptions ?? NO_SWAPS}
        freeSwaps={prompt ? review.swapOptions(prompt.questId) : NO_SWAPS}
        onDecide={(decision) => {
          if (prompt) review.decide(prompt.questId, decision);
          setDeciding(null);
        }}
        onClose={() => setDeciding(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: space[2] },
  upper: { textTransform: "uppercase" },
  intro: { marginTop: space[1] },
});
