import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { QuestId } from "@/engine/types";
import { onboardingScene } from "@/features/illustrations/scenes";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { OnboardingError } from "@/features/onboarding/OnboardingError";
import { OnboardingLoading } from "@/features/onboarding/OnboardingLoading";
import { PlanQuestCard } from "@/features/onboarding/PlanQuestCard";
import { usePlanDraft } from "@/features/onboarding/usePlanDraft";
import { usePlanText } from "@/features/onboarding/usePlanText";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { IllustratedScreen } from "@/ui/components/IllustratedScreen";
import { Reveal } from "@/ui/components/Reveal";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";

export default function PlanReviewScreen() {
  const { t } = useTranslation();
  const text = usePlanText();
  const draft = usePlanDraft();
  const [swapping, setSwapping] = useState<QuestId | null>(null);

  if (draft.status === "loading") return <OnboardingLoading scene="plan" />;
  if (draft.status === "error") return <OnboardingError errorCode={draft.errorCode} onRetry={draft.retry} />;

  const footer = (
    <>
      {draft.isEdited ? (
        <Button
          variant="secondary"
          label={t("planReview.restore")}
          onPress={() => {
            setSwapping(null);
            draft.restore();
          }}
        />
      ) : null}
      <Button label={t("planReview.continue")} onPress={() => router.push("/journey-summary")} />
    </>
  );

  return (
    <IllustratedScreen
      scene={onboardingScene("plan")}
      scroll
      title={t("planReview.title")}
      accessory={<LanguageToggle />}
      footer={footer}
    >
      <Reveal index={0} style={styles.intro}>
        <AppText tone="muted">{t("planReview.intro")}</AppText>
        <SectionLabel>{t("planReview.count", { count: draft.quests.length })}</SectionLabel>
      </Reveal>
      {draft.editErrorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${draft.editErrorCode}`)}
        </AppText>
      ) : null}
      {draft.quests.map(({ planned, pillar, obstacle, alternatives, canRemove }, index) => {
        const name = text.questName(planned.questId);
        const isSwapping = swapping === planned.questId;
        return (
          <Reveal key={planned.questId} index={index + 1}>
            <PlanQuestCard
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
                          compact
                          label={alternativeName}
                          accessibilityLabel={t("planReview.swapOptionA11y", {
                            quest: name,
                            alternative: alternativeName,
                          })}
                          onPress={() => {
                            draft.swap(planned.questId, alternative);
                            setSwapping(null);
                          }}
                        />
                      );
                    })
                  )}
                  <Button
                    variant="ghost"
                    compact
                    label={t("planReview.cancel")}
                    onPress={() => setSwapping(null)}
                  />
                </View>
              ) : (
                <View style={styles.actions}>
                  <View style={styles.action}>
                    <Button
                      variant="secondary"
                      compact
                      label={t("planReview.swap")}
                      accessibilityLabel={t("planReview.swapA11y", { quest: name })}
                      onPress={() => setSwapping(planned.questId)}
                    />
                  </View>
                  <View style={styles.action}>
                    <Button
                      variant="secondary"
                      compact
                      label={t("planReview.remove")}
                      accessibilityLabel={t("planReview.removeA11y", { quest: name })}
                      disabled={!canRemove}
                      onPress={() => draft.remove(planned.questId)}
                    />
                  </View>
                </View>
              )}
              {!canRemove && !isSwapping ? (
                <AppText variant="small" tone="muted">
                  {t("planReview.lastQuest")}
                </AppText>
              ) : null}
            </PlanQuestCard>
          </Reveal>
        );
      })}
    </IllustratedScreen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: space[3] },
  swap: { gap: space[2] },
  actions: { flexDirection: "row", gap: space[2] },
  action: { flex: 1 },
});
