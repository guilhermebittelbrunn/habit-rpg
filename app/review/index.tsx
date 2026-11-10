import { Redirect, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { ReviewError } from "@/features/review/ReviewError";
import { ReviewNotesCard } from "@/features/review/ReviewNotesCard";
import { useReviewText } from "@/features/review/useReviewText";
import { useWeeklyReview } from "@/features/review/useWeeklyReview";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Screen } from "@/ui/components/Screen";

const NO_NOTES = { automaticity: null, liking: null };

export default function ReviewNotesScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const review = useWeeklyReview(today);
  const text = useReviewText();

  if (review.status === "loading") return <BootLoading />;
  if (review.status === "error") {
    return <ReviewError errorCode={review.errorCode} onRetry={review.retry} onGoToday={review.goToday} />;
  }
  if (review.status === "none") return <Redirect href="/today" />;

  const { pending, preview } = review;

  return (
    <Screen
      scroll
      footer={<Button label={t("review.showResult")} onPress={() => router.push("/review/result")} />}
    >
      <AppText variant="title" accessibilityRole="header">
        {t("review.title", { week: pending.weekNumber })}
      </AppText>
      <AppText variant="label" tone="muted">
        {text.range(pending.week.startDate, pending.lastDay)}
      </AppText>
      <AppText tone="muted">{t("review.intro")}</AppText>
      {pending.canDefer ? (
        <>
          <AppText tone="muted">{t("review.laterHint")}</AppText>
          <Button variant="secondary" label={t("review.later")} onPress={review.later} />
        </>
      ) : null}
      {preview.quests.map((quest) => (
        <ReviewNotesCard
          key={quest.questId}
          name={text.questName(quest.questId)}
          rate={text.rate(quest.done, quest.scheduled)}
          finished={quest.outcome === "finished"}
          notes={review.notes[quest.questId] ?? NO_NOTES}
          onNote={(field, value) => review.setNote(quest.questId, field, value)}
        />
      ))}
    </Screen>
  );
}
