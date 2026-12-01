import { router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { HostInstance } from "react-native";
import type { QuestId } from "@/engine/types";
import { onboardingScene } from "@/features/illustrations/scenes";
import { AnchorPicker } from "@/features/onboarding/AnchorPicker";
import { CurrentDaysPicker } from "@/features/onboarding/CurrentDaysPicker";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { OnboardingError } from "@/features/onboarding/OnboardingError";
import { OnboardingLoading } from "@/features/onboarding/OnboardingLoading";
import { PlanQuestCard } from "@/features/onboarding/PlanQuestCard";
import { usePlanDraft } from "@/features/onboarding/usePlanDraft";
import { usePlanText } from "@/features/onboarding/usePlanText";
import { useScrollReveal } from "@/features/onboarding/useScrollReveal";
import { WeekOneDays } from "@/features/onboarding/WeekOneDays";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { IllustratedScreen } from "@/ui/components/IllustratedScreen";
import { Reveal } from "@/ui/components/Reveal";

export default function IfThenScreen() {
  const { t } = useTranslation();
  const text = usePlanText();
  const draft = usePlanDraft();
  const [editing, setEditing] = useState<QuestId | null>(null);
  const [answering, setAnswering] = useState<QuestId | null>(null);
  const reveal = useScrollReveal();
  const daysPickerRef = useRef<HostInstance>(null);
  const anchorPickerRef = useRef<HostInstance>(null);

  if (draft.status === "loading") return <OnboardingLoading scene="plan" />;
  if (draft.status === "error") return <OnboardingError errorCode={draft.errorCode} onRetry={draft.retry} />;

  const canChangeAnchor = draft.anchorOptions.length > 1;
  const lastQuestId = draft.quests.at(-1)?.planned.questId;

  return (
    <IllustratedScreen
      scene={onboardingScene("plan")}
      scroll
      scrollRef={reveal.scrollRef}
      onScroll={reveal.onScroll}
      title={t("ifThen.title")}
      accessory={<LanguageToggle />}
      footer={<Button label={t("ifThen.continue")} onPress={() => router.push("/plan-review")} />}
    >
      <Reveal index={0}>
        <AppText tone="muted">{t("ifThen.intro")}</AppText>
      </Reveal>
      {draft.editErrorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${draft.editErrorCode}`)}
        </AppText>
      ) : null}
      {draft.quests.map(({ planned, currentDays }, index) => {
        const name = text.questName(planned.questId);
        const isEditing = editing === planned.questId;
        const isAnswering = answering === planned.questId;
        const isLast = planned.questId === lastQuestId;
        return (
          <Reveal key={planned.questId} index={index + 1}>
            <PlanQuestCard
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
                  compact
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
                  <AppText variant="bodyStrong">{t("ifThen.currentDays.question")}</AppText>
                  <AppText variant="small" tone="muted">
                    {t("ifThen.currentDays.hint", { max: currentDays.max })}
                  </AppText>
                  <CurrentDaysPicker
                    ref={daysPickerRef}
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
                    onLayout={() => reveal.reveal(daysPickerRef.current, isLast)}
                  />
                </>
              ) : null}
              {canChangeAnchor ? (
                <Button
                  variant="secondary"
                  compact
                  label={t("ifThen.changeAnchor")}
                  accessibilityLabel={t("ifThen.changeAnchorA11y", { quest: name })}
                  onPress={() => setEditing(isEditing ? null : planned.questId)}
                />
              ) : null}
              {canChangeAnchor && isEditing ? (
                <AnchorPicker
                  ref={anchorPickerRef}
                  options={draft.anchorOptions}
                  value={planned.anchor}
                  labelOf={(anchor) => t(`onboarding.S11.options.${anchor}`)}
                  accessibilityLabelOf={(anchor) =>
                    t("ifThen.anchorOptionA11y", {
                      anchor: t(`onboarding.S11.options.${anchor}`),
                      quest: name,
                    })
                  }
                  onSelect={(anchor) => {
                    draft.setAnchor(planned.questId, anchor);
                    setEditing(null);
                  }}
                  onLayout={() => reveal.reveal(anchorPickerRef.current, isLast)}
                />
              ) : null}
            </PlanQuestCard>
          </Reveal>
        );
      })}
    </IllustratedScreen>
  );
}
