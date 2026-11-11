import { Redirect, router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { questScene, questSceneFocus } from "@/features/illustrations/scenes";
import { ReviewError } from "@/features/review/ReviewError";
import { REVIEW_SCENE_QUEST } from "@/features/review/reviewScene";
import { useReviewText } from "@/features/review/useReviewText";
import { useWeeklyReview } from "@/features/review/useWeeklyReview";
import {
  AppText,
  Button,
  CelebrationBackdrop,
  CelebrationScreen,
  REPEAT_PRESS_GUARD_MS,
  StatTile,
  space,
} from "@/ui";

export default function ReviewIntroScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const review = useWeeklyReview(today);
  const text = useReviewText();
  const lastStartAt = useRef(0);

  if (review.status === "loading") return <BootLoading />;
  if (review.status === "error") {
    return <ReviewError errorCode={review.errorCode} onRetry={review.retry} onGoToday={review.goToday} />;
  }
  if (review.status === "none") return <Redirect href="/today" />;

  const { pending, opening } = review;

  function start() {
    const now = Date.now();
    if (now - lastStartAt.current < REPEAT_PRESS_GUARD_MS) return;
    lastStartAt.current = now;
    router.push("/review/result");
  }

  return (
    <CelebrationScreen
      backdrop={
        <CelebrationBackdrop
          source={questScene(REVIEW_SCENE_QUEST)}
          focus={questSceneFocus(REVIEW_SCENE_QUEST)}
          veil="graduation"
        />
      }
      align="start"
      eyebrow={t("review.opening.eyebrow", { week: pending.weekNumber })}
      eyebrowTone="accent"
      title={t("review.opening.title")}
      body={
        opening.nextWeekNumber === null
          ? t("review.opening.bodyLast")
          : t("review.opening.body", { week: opening.nextWeekNumber })
      }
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
    >
      <View style={styles.tiles}>
        <StatTile label={t("review.opening.quests")} value={String(opening.questCount)} />
        <StatTile label={t("review.opening.rate")} value={text.percentValue(opening.percent)} />
        <StatTile
          label={t("review.opening.decisions")}
          value={String(opening.decisionCount)}
          tone={opening.decisionCount > 0 ? "accent" : "default"}
        />
      </View>
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: "row", gap: space[2] },
  hint: { textAlign: "center" },
});
