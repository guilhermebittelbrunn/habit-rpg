import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppText } from "@/ui/components/AppText";
import { ConfirmDialog } from "@/ui/components/ConfirmDialog";
import { ListBlock, ListGroup, ListRow } from "@/ui/components/ListGroup";
import { REPEAT_PRESS_GUARD_MS } from "@/ui/tokens";
import type { RedoQuestionnaire } from "./useRedoQuestionnaire";

export interface RedoQuestionnaireCardProps {
  redo: RedoQuestionnaire;
  /** A retake was started and not confirmed. */
  hasDraft: boolean;
  disabled: boolean;
}

export function RedoQuestionnaireCard({ redo, hasDraft, disabled }: RedoQuestionnaireCardProps) {
  const { t } = useTranslation();
  const [confirming, setConfirming] = useState(false);
  const lastConfirmAt = useRef(0);

  // The busy guard in start() ends once the draft is saved; a second tap on a dialog still on screen would
  // then push the next screen twice.
  function confirm() {
    const now = Date.now();
    if (now - lastConfirmAt.current < REPEAT_PRESS_GUARD_MS) return;
    lastConfirmAt.current = now;
    setConfirming(false);
    void redo.start();
  }

  return (
    <>
      <ListGroup label={t("settings.redo.label")} footer={t("settings.redo.explanation")}>
        {hasDraft ? (
          <ListBlock key="pending">
            <AppText variant="bodyStrong">{t("settings.redo.pending")}</AppText>
          </ListBlock>
        ) : null}
        {hasDraft ? (
          <ListRow
            key="continue"
            tone="accent"
            label={t("settings.redo.continue")}
            loading={redo.isBusy}
            disabled={disabled}
            haptic="light"
            onPress={redo.start}
          />
        ) : null}
        {hasDraft ? (
          <ListRow
            key="discard"
            label={t("settings.redo.discard")}
            disabled={disabled || redo.isBusy}
            onPress={redo.discard}
          />
        ) : null}
        {hasDraft ? null : (
          <ListRow
            key="start"
            tone="accent"
            label={t("settings.redo.start")}
            loading={redo.isBusy}
            disabled={disabled}
            haptic="light"
            onPress={() => setConfirming(true)}
          />
        )}
        {redo.errorCode ? (
          <ListBlock key="error">
            <AppText tone="danger" accessibilityRole="alert">
              {t(`errors.${redo.errorCode}`)}
            </AppText>
          </ListBlock>
        ) : null}
      </ListGroup>
      <ConfirmDialog
        visible={confirming}
        title={t("settings.redo.confirm.title")}
        paragraphs={[
          t("settings.redo.confirm.changes"),
          t("settings.redo.confirm.keeps"),
          t("settings.redo.confirm.untilPlan"),
        ]}
        confirmLabel={t("settings.redo.confirm.confirm")}
        cancelLabel={t("settings.redo.confirm.cancel")}
        onConfirm={confirm}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
