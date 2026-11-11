import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { QuestId } from "@/engine/types";
import { onboardingScene } from "@/features/illustrations/scenes";
import { routeAfterOnboarding } from "@/features/onboarding/afterOnboarding";
import { OnboardingError } from "@/features/onboarding/OnboardingError";
import { OnboardingLoading } from "@/features/onboarding/OnboardingLoading";
import { PlanQuestCard } from "@/features/onboarding/PlanQuestCard";
import { useConfirmOnboarding } from "@/features/onboarding/useConfirmOnboarding";
import { usePlanDraft } from "@/features/onboarding/usePlanDraft";
import { usePlanText } from "@/features/onboarding/usePlanText";
import { getNotificationScheduler } from "@/features/reminders/scheduler";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { IllustratedScreen } from "@/ui/components/IllustratedScreen";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";

export default function PlanReviewScreen() {
  const { t } = useTranslation();
  const text = usePlanText();
  const draft = usePlanDraft();
  const confirmation = useConfirmOnboarding();
  const [swapping, setSwapping] = useState<QuestId | null>(null);

  if (draft.status === "loading") return <OnboardingLoading scene="plan" />;
  if (draft.status === "error") return <OnboardingError errorCode={draft.errorCode} onRetry={draft.retry} />;

  async function handleConfirm() {
    if (draft.status !== "ready") return;
    if (await confirmation.confirm(draft.inputs, draft.selection)) {
      const next = await routeAfterOnboarding(getNotificationScheduler());
      router.dismissAll();
      router.replace(next);
    }
  }

  const footer = (
    <>
      {confirmation.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${confirmation.errorCode}`)}
        </AppText>
      ) : null}
      {draft.isEdited ? (
        <Button
          variant="secondary"
          label={t("planReview.restore")}
          disabled={confirmation.isSaving}
          onPress={() => {
            setSwapping(null);
            draft.restore();
          }}
        />
      ) : null}
      <Button label={t("planReview.confirm")} loading={confirmation.isSaving} onPress={handleConfirm} />
    </>
  );

  return (
    <IllustratedScreen scene={onboardingScene("plan")} scroll title={t("planReview.title")} footer={footer}>
      <AppText tone="muted">{t("planReview.intro")}</AppText>
      <AppText variant="label" tone="muted">
        {t("planReview.count", { count: draft.quests.length })}
      </AppText>
      {draft.editErrorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${draft.editErrorCode}`)}
        </AppText>
      ) : null}
      {draft.quests.map(({ planned, pillar, obstacle, alternatives, canRemove }) => {
        const name = text.questName(planned.questId);
        const isSwapping = swapping === planned.questId;
        return (
          <PlanQuestCard
            key={planned.questId}
            name={name}
            caption={t(`pillars.${pillar}`)}
            sentence={text.ifThenSentence(planned)}
            obstacle={text.obstacleSentence(planned.questId, obstacle)}
          >
            {isSwapping ? (
              <View style={styles.swap}>
                <SectionLabel>{t("planReview.swapTitle")}</SectionLabel>
                {alternatives.length === 0 ? (
                  <AppText tone="muted">{t("planReview.noAlternatives")}</AppText>
                ) : (
                  alternatives.map((alternative) => {
                    const alternativeName = text.questName(alternative);
                    return (
                      <Button
                        key={alternative}
                        variant="secondary"
                        label={alternativeName}
                        accessibilityLabel={t("planReview.swapOptionA11y", {
                          quest: name,
                          alternative: alternativeName,
                        })}
                        disabled={confirmation.isSaving}
                        onPress={() => {
                          draft.swap(planned.questId, alternative);
                          setSwapping(null);
                        }}
                      />
                    );
                  })
                )}
                <Button
                  variant="secondary"
                  label={t("planReview.cancel")}
                  onPress={() => setSwapping(null)}
                />
              </View>
            ) : (
              <View style={styles.actions}>
                <View style={styles.action}>
                  <Button
                    variant="secondary"
                    label={t("planReview.swap")}
                    accessibilityLabel={t("planReview.swapA11y", { quest: name })}
                    disabled={confirmation.isSaving}
                    onPress={() => setSwapping(planned.questId)}
                  />
                </View>
                <View style={styles.action}>
                  <Button
                    variant="secondary"
                    label={t("planReview.remove")}
                    accessibilityLabel={t("planReview.removeA11y", { quest: name })}
                    disabled={!canRemove || confirmation.isSaving}
                    onPress={() => draft.remove(planned.questId)}
                  />
                </View>
              </View>
            )}
            {!canRemove && !isSwapping ? (
              <AppText variant="label" tone="muted">
                {t("planReview.lastQuest")}
              </AppText>
            ) : null}
          </PlanQuestCard>
        );
      })}
    </IllustratedScreen>
  );
}

const styles = StyleSheet.create({
  swap: { gap: space[2] },
  actions: { flexDirection: "row", gap: space[2] },
  action: { flex: 1 },
});
