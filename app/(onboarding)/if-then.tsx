import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { QuestId } from "@/engine/types";
import { onboardingScene } from "@/features/illustrations/scenes";
import { AnchorPicker } from "@/features/onboarding/AnchorPicker";
import { CurrentDaysPicker } from "@/features/onboarding/CurrentDaysPicker";
import { OnboardingError } from "@/features/onboarding/OnboardingError";
import { OnboardingLoading } from "@/features/onboarding/OnboardingLoading";
import { PlanQuestCard } from "@/features/onboarding/PlanQuestCard";
import { usePlanDraft } from "@/features/onboarding/usePlanDraft";
import { usePlanText } from "@/features/onboarding/usePlanText";
import { WeekOneDays } from "@/features/onboarding/WeekOneDays";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { IllustratedScreen } from "@/ui/components/IllustratedScreen";

export default function IfThenScreen() {
  const { t } = useTranslation();
  const text = usePlanText();
  const draft = usePlanDraft();
  const [editing, setEditing] = useState<QuestId | null>(null);
  const [answering, setAnswering] = useState<QuestId | null>(null);

  if (draft.status === "loading") return <OnboardingLoading scene="plan" />;
  if (draft.status === "error") return <OnboardingError errorCode={draft.errorCode} onRetry={draft.retry} />;

  const canChangeAnchor = draft.anchorOptions.length > 1;

  return (
    <IllustratedScreen
      scene={onboardingScene("plan")}
      scroll
      title={t("ifThen.title")}
      footer={<Button label={t("ifThen.continue")} onPress={() => router.push("/plan-review")} />}
    >
      <AppText tone="muted">{t("ifThen.intro")}</AppText>
      {draft.editErrorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${draft.editErrorCode}`)}
        </AppText>
      ) : null}
      {draft.quests.map(({ planned, currentDays }) => {
        const name = text.questName(planned.questId);
        const isEditing = editing === planned.questId;
        const isAnswering = answering === planned.questId;
        return (
          <PlanQuestCard
            key={planned.questId}
            name={name}
            caption={t("ifThen.frequency", { count: planned.frequency })}
            sentence={text.ifThenSentence(planned)}
            schedule={
              <WeekOneDays
                startDate={draft.plan.startDate}
                days={planned.days}
                questName={name}
                frequency={planned.frequency}
              />
            }
            note={planned.flexible ? t("ifThen.flexible") : undefined}
          >
            {currentDays ? (
              <Button
                variant="secondary"
                label={text.currentDaysAnswer(currentDays)}
                accessibilityLabel={t("ifThen.currentDays.buttonA11y", {
                  quest: name,
                  answer: text.currentDaysAnswer(currentDays),
                })}
                onPress={() => setAnswering(isAnswering ? null : planned.questId)}
              />
            ) : null}
            {currentDays && isAnswering ? (
              <>
                <AppText>{t("ifThen.currentDays.question")}</AppText>
                <AppText variant="label" tone="muted">
                  {t("ifThen.currentDays.hint", { max: currentDays.max })}
                </AppText>
                <CurrentDaysPicker
                  max={currentDays.max}
                  value={currentDays.value}
                  labelOf={(days) => text.currentDaysOption(days, currentDays.max)}
                  accessibilityLabelOf={(days) =>
                    text.currentDaysOptionA11y(planned.questId, days, currentDays.max)
                  }
                  onSelect={(days) => {
                    draft.setCurrentDays(planned.questId, days);
                    setAnswering(null);
                  }}
                />
              </>
            ) : null}
            {canChangeAnchor ? (
              <Button
                variant="secondary"
                label={t("ifThen.changeAnchor")}
                accessibilityLabel={t("ifThen.changeAnchorA11y", { quest: name })}
                onPress={() => setEditing(isEditing ? null : planned.questId)}
              />
            ) : null}
            {canChangeAnchor && isEditing ? (
              <AnchorPicker
                options={draft.anchorOptions}
                value={planned.anchor}
                labelOf={(anchor) => t(`onboarding.S11.options.${anchor}`)}
                accessibilityLabelOf={(anchor) =>
                  t("ifThen.anchorOptionA11y", { anchor: t(`onboarding.S11.options.${anchor}`), quest: name })
                }
                onSelect={(anchor) => {
                  draft.setAnchor(planned.questId, anchor);
                  setEditing(null);
                }}
              />
            ) : null}
          </PlanQuestCard>
        );
      })}
    </IllustratedScreen>
  );
}
