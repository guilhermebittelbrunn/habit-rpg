import { Redirect, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { BootLoading } from "@/features/app/BootLoading";
import { ReviewError } from "@/features/review/ReviewError";
import { ReviewResultCard } from "@/features/review/ReviewResultCard";
import { SuggestionCard } from "@/features/review/SuggestionCard";
import { useReviewResult } from "@/features/review/useReviewResult";
import { useReviewText } from "@/features/review/useReviewText";
import { useSaveReview } from "@/features/review/useSaveReview";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Screen } from "@/ui/components/Screen";

export default function ReviewResultScreen() {
  const { t } = useTranslation();
  const review = useReviewResult();
  const save = useSaveReview();
  const text = useReviewText();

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

  const { pending, result, cards, choices, totalPercent } = review;
  const busy = save.isSaving || save.saved;

  async function confirm() {
    if (await save.confirm()) router.replace("/today");
  }

  return (
    <Screen
      scroll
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
      <AppText variant="title" accessibilityRole="header">
        {t("review.result.title", { week: pending.weekNumber })}
      </AppText>
      <AppText variant="bodyStrong">
        {totalPercent === null
          ? t("review.rateNone")
          : t("review.result.total", {
              done: result.done,
              scheduled: result.scheduled,
              percent: totalPercent,
            })}
      </AppText>
      <AppText tone={review.weekXp > 0 ? "accent" : "muted"}>
        {review.weekXp > 0 ? t("review.result.weekXp", { xp: review.weekXp }) : text.noWeekXp()}
      </AppText>
      {result.nextWeek === null ? <AppText tone="muted">{t("review.result.lastWeek")}</AppText> : null}
      {cards.map((card) => (
        <ReviewResultCard
          key={card.questId}
          card={card}
          text={text}
          graduationXp={review.graduationXp(card.questId)}
          decision={review.decisionOf(card.questId)}
          freeSwaps={review.swapOptions(card.questId)}
          disabled={busy}
          onDecide={(decision) => review.decide(card.questId, decision)}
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
    </Screen>
  );
}
