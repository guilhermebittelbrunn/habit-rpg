import { Redirect, router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { useChapterText } from "@/features/illustrations/useChapterText";
import { ReviewError } from "@/features/review/ReviewError";
import { reviewChapter, reviewIntroScene } from "@/features/review/reviewScene";
import { useReviewText } from "@/features/review/useReviewText";
import { useWeeklyReview } from "@/features/review/useWeeklyReview";
import {
  AppText,
  Button,
  CelebrationBackdrop,
  CelebrationScreen,
  ChapterCover,
  REPEAT_PRESS_GUARD_MS,
  Reveal,
  SCREEN_GUTTER,
  space,
} from "@/ui";
import { StatLedger } from "@/ui/components/StatLedger";

export default function ReviewIntroScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const review = useWeeklyReview(today);
  const text = useReviewText();
  const chapterText = useChapterText();
  const lastStartAt = useRef(0);

  if (review.status === "loading") return <BootLoading />;
  if (review.status === "error") {
    return <ReviewError errorCode={review.errorCode} onRetry={review.retry} onGoToday={review.goToday} />;
  }
  if (review.status === "none") return <Redirect href="/today" />;

  const { pending, opening } = review;
  const { chapter, cover } = reviewChapter(pending.weekNumber);
  const scene = cover === null ? reviewIntroScene() : null;
  const explanation =
    opening.nextWeekNumber === null
      ? t("review.opening.bodyLast")
      : t("review.opening.body", { week: opening.nextWeekNumber });

  function start() {
    const now = Date.now();
    if (now - lastStartAt.current < REPEAT_PRESS_GUARD_MS) return;
    lastStartAt.current = now;
    router.push("/review/result");
  }

  return (
    <CelebrationScreen
      backdrop={
        scene ? <CelebrationBackdrop source={scene.source} focus={scene.focus} veil="graduation" /> : null
      }
      hero={
        cover
          ? (hero) => (
              <Reveal style={styles.coverSlot}>
                <ChapterCover
                  source={cover.source}
                  focus={cover.focus}
                  aspectRatio={cover.aspectRatio}
                  maxHeight={hero.height - COVER_SLOT_PADDING * 2}
                />
              </Reveal>
            )
          : undefined
      }
      align="start"
      eyebrow={
        cover
          ? t("review.opening.chapterEyebrow", { chapter, week: pending.weekNumber })
          : t("review.opening.eyebrow", { week: pending.weekNumber })
      }
      eyebrowTone="accent"
      title={cover ? chapterText.title(chapter) : t("review.opening.title")}
      body={cover ? chapterText.line(chapter) : explanation}
      action={{ label: t("review.opening.start"), onPress: start }}
      afterAction={
        pending.canDefer ? (
          <>
            <Button variant="ghost" label={t("review.later")} onPress={review.later} />
            <AppText variant="small" tone="muted" style={styles.hint}>
              {t("review.laterHint")}
            </AppText>
          </>
        ) : null
      }
      entrance
    >
      <StatLedger
        stats={[
          { id: "quests", label: t("review.opening.quests"), value: String(opening.questCount) },
          { id: "rate", label: t("review.opening.rate"), value: text.percentValue(opening.percent) },
          {
            id: "decisions",
            label: t("review.opening.decisions"),
            value: String(opening.decisionCount),
            tone: opening.decisionCount > 0 ? "accent" : "default",
          },
        ]}
      />
      {cover ? (
        <AppText variant="small" tone="muted">
          {explanation}
        </AppText>
      ) : null}
    </CelebrationScreen>
  );
}

const COVER_SLOT_PADDING = space[4];

const styles = StyleSheet.create({
  coverSlot: { alignSelf: "stretch", paddingHorizontal: SCREEN_GUTTER, paddingVertical: COVER_SLOT_PADDING },
  hint: { textAlign: "center" },
});
