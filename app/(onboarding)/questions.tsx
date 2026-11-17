import { router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { BootError } from "@/features/app/BootError";
import { SETTINGS_FROM_ONBOARDING } from "@/features/backup/useImportBackup";
import { onboardingScene } from "@/features/illustrations/scenes";
import { BodyFields } from "@/features/onboarding/BodyFields";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { OnboardingLoading } from "@/features/onboarding/OnboardingLoading";
import { OptionShortcuts } from "@/features/onboarding/OptionShortcuts";
import {
  questionHint,
  questionOptions,
  questionShortcuts,
  selectedOptions,
} from "@/features/onboarding/questionOptions";
import { useQuestionnaire } from "@/features/onboarding/useQuestionnaire";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { ChoiceList } from "@/ui/components/ChoiceList";
import { IllustratedScreen } from "@/ui/components/IllustratedScreen";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { ScaleSelector } from "@/ui/components/ScaleSelector";
import { REPEAT_PRESS_GUARD_MS, space } from "@/ui/tokens";

export default function QuestionsScreen() {
  const { t } = useTranslation();
  const questionnaire = useQuestionnaire();
  const { step } = questionnaire;
  const mountedAt = useRef(Date.now());

  if (questionnaire.loadErrorCode) {
    return <BootError errorCode={questionnaire.loadErrorCode} onRetry={questionnaire.retry} />;
  }
  if (!step) return <OnboardingLoading scene="questionnaire" />;

  const { question, value, progress } = step;
  const counter = { current: progress.position, total: progress.total };
  const hint = questionHint(t, question);
  const shortcuts = questionShortcuts(t, question);

  function openRestore() {
    // This button sits where the welcome's "Start" was; the second tap of a double tap must not open Settings.
    if (Date.now() - mountedAt.current < REPEAT_PRESS_GUARD_MS) return;
    router.push({ pathname: "/settings", params: { from: SETTINGS_FROM_ONBOARDING } });
  }

  async function handleNext() {
    if ((await questionnaire.next()) === "finished") router.push("/health");
  }

  const footer = (
    <>
      {questionnaire.saveErrorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${questionnaire.saveErrorCode}`)}
        </AppText>
      ) : null}
      <View style={styles.buttons}>
        {step.canGoBack ? (
          <View style={styles.button}>
            <Button
              variant="secondary"
              label={t("common.back")}
              disabled={questionnaire.isSaving}
              onPress={questionnaire.back}
            />
          </View>
        ) : null}
        <View style={styles.button}>
          <Button
            label={t("questionnaire.next")}
            disabled={!step.canContinue}
            loading={questionnaire.isSaving}
            onPress={handleNext}
          />
        </View>
      </View>
      {step.canGoBack ? null : (
        <Button
          variant="secondary"
          label={t("questionnaire.restoreBackup")}
          disabled={questionnaire.isSaving}
          onPress={openRestore}
        />
      )}
    </>
  );

  return (
    <IllustratedScreen
      contentKey={question.id}
      scene={onboardingScene("questionnaire")}
      scroll
      avoidKeyboard={question.kind === "body"}
      footer={footer}
    >
      <View style={styles.progress}>
        <View style={styles.progressRow}>
          <AppText variant="label" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
            {t("questionnaire.progress", counter)}
          </AppText>
          <LanguageToggle />
        </View>
        <ProgressBar
          value={progress.position / progress.total}
          accessibilityLabel={t("questionnaire.progressA11y", counter)}
        />
      </View>
      <AppText variant="heading" accessibilityRole="header">
        {t(`onboarding.${question.id}.title`)}
      </AppText>
      {hint ? <AppText tone="muted">{hint}</AppText> : null}
      {shortcuts.length > 0 ? (
        <OptionShortcuts
          shortcuts={shortcuts}
          activeId={step.activeShortcut}
          disabled={questionnaire.isSaving}
          accessibilityLabelOf={(shortcut) => t("questionnaire.shortcutA11y", { shortcut })}
          onSelect={questionnaire.chooseShortcut}
        />
      ) : null}
      {question.kind === "scale" ? (
        <ScaleSelector
          min={question.min}
          max={question.max}
          value={typeof value === "number" ? value : null}
          minLabel={t("questionnaire.scale.min", { value: question.min })}
          maxLabel={t("questionnaire.scale.max", { value: question.max })}
          optionLabel={(option) => t("questionnaire.scale.optionA11y", { value: option, max: question.max })}
          disabled={questionnaire.isSaving}
          onSelect={questionnaire.choose}
        />
      ) : (
        <ChoiceList
          key={question.id}
          mode={question.kind === "multiple" ? "multiple" : "single"}
          options={questionOptions(t, question)}
          selected={selectedOptions(question, value)}
          ordered={question.kind === "multiple" && question.ordered === true}
          disabled={questionnaire.isSaving}
          onToggle={questionnaire.choose}
          rankLabel={(option, rank) => t("questionnaire.rankA11y", { option, rank })}
        />
      )}
      {question.kind === "body" ? (
        <BodyFields
          question={question}
          value={value}
          invalid={step.measureInvalid}
          disabled={questionnaire.isSaving}
          onChange={questionnaire.setMeasure}
        />
      ) : null}
    </IllustratedScreen>
  );
}

const styles = StyleSheet.create({
  progress: { gap: space[2] },
  progressRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  buttons: { flexDirection: "row", gap: space[3] },
  button: { flex: 1 },
});
