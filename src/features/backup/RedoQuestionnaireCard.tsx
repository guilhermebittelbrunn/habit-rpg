import { useTranslation } from "react-i18next";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import type { RedoQuestionnaire } from "./useRedoQuestionnaire";

export interface RedoQuestionnaireCardProps {
  redo: RedoQuestionnaire;
  /** A retake was started and not confirmed. */
  hasDraft: boolean;
  disabled: boolean;
}

export function RedoQuestionnaireCard({ redo, hasDraft, disabled }: RedoQuestionnaireCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <SectionLabel>{t("settings.redo.label")}</SectionLabel>
      <AppText tone="muted">{t("settings.redo.explanation")}</AppText>
      {hasDraft ? (
        <>
          <AppText variant="bodyStrong">{t("settings.redo.pending")}</AppText>
          <Button
            label={t("settings.redo.continue")}
            loading={redo.isBusy}
            disabled={disabled}
            onPress={redo.start}
          />
          <Button
            variant="secondary"
            label={t("settings.redo.discard")}
            disabled={disabled || redo.isBusy}
            onPress={redo.discard}
          />
        </>
      ) : (
        <Button
          variant="secondary"
          label={t("settings.redo.start")}
          loading={redo.isBusy}
          disabled={disabled}
          onPress={redo.start}
        />
      )}
      {redo.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${redo.errorCode}`)}
        </AppText>
      ) : null}
    </Card>
  );
}
