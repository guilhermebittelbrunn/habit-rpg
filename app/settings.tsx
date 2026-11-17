import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { BackupCard } from "@/features/backup/BackupCard";
import { EraseAllCard } from "@/features/backup/EraseAllCard";
import { RedoQuestionnaireCard } from "@/features/backup/RedoQuestionnaireCard";
import { useBackupStatus } from "@/features/backup/useBackupStatus";
import { useEraseAll } from "@/features/backup/useEraseAll";
import { useExportBackup } from "@/features/backup/useExportBackup";
import { SETTINGS_FROM_ONBOARDING, useImportBackup } from "@/features/backup/useImportBackup";
import { useRedoQuestionnaire } from "@/features/backup/useRedoQuestionnaire";
import { AnchorTimeList } from "@/features/reminders/AnchorTimeList";
import { ReminderPermissionCard } from "@/features/reminders/ReminderPermissionCard";
import { useReminderSettings } from "@/features/reminders/useReminderSettings";
import { HealthSourceCard } from "@/features/settings/HealthSourceCard";
import { LanguagePicker } from "@/features/settings/LanguagePicker";
import { useHealthSource } from "@/features/settings/useHealthSource";
import { useLanguagePreference } from "@/features/settings/useLanguagePreference";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { Screen } from "@/ui/components/Screen";
import { SectionLabel } from "@/ui/components/SectionLabel";

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const languagePreference = useLanguagePreference();
  const reminders = useReminderSettings();
  const backup = useBackupStatus();
  const exporter = useExportBackup(backup.reload);
  const importer = useImportBackup({ keepLanguage: from === SETTINGS_FROM_ONBOARDING });
  const erase = useEraseAll();
  const redo = useRedoQuestionnaire(backup.reload);
  const healthSource = useHealthSource();
  const busy =
    exporter.isExporting || importer.step === "picking" || importer.step === "replacing" || erase.isErasing;
  const dataReplaced = importer.step === "done" || erase.done;

  // The entry route decides between Today, the review and the questionnaire for the new data.
  useEffect(() => {
    if (!dataReplaced) return;
    if (router.canDismiss()) router.dismissAll();
    router.replace("/");
  }, [dataReplaced]);

  return (
    <Screen scroll>
      <Card>
        <SectionLabel>{t("settings.language.label")}</SectionLabel>
        <AppText tone="muted">{t("settings.language.hint")}</AppText>
        <LanguagePicker
          value={languagePreference.language}
          options={languagePreference.options}
          disabled={languagePreference.isSaving}
          onSelect={languagePreference.selectLanguage}
        />
        {languagePreference.errorCode ? (
          <AppText tone="danger" accessibilityRole="alert">
            {t(`errors.${languagePreference.errorCode}`)}
          </AppText>
        ) : null}
      </Card>
      <ReminderPermissionCard
        permission={reminders.permission}
        sync={reminders.sync}
        isRequesting={reminders.isRequesting}
        canOpenSystemSettings={reminders.canOpenSystemSettings}
        onEnable={reminders.enable}
        onOpenSystemSettings={reminders.openSystemSettings}
      />
      <AnchorTimeList
        anchors={reminders.anchors}
        ready={reminders.anchorsReady}
        savingAnchor={reminders.savingAnchor}
        errorCode={reminders.anchorErrorCode}
        onShift={reminders.shift}
      />
      <HealthSourceCard source={healthSource} />
      <BackupCard
        lastBackupAt={backup.lastBackupAt}
        exporter={exporter}
        importer={importer}
        disabled={busy}
      />
      {backup.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${backup.errorCode}`)}
        </AppText>
      ) : null}
      {backup.hasProgram ? (
        <RedoQuestionnaireCard redo={redo} hasDraft={backup.hasDraft} disabled={busy} />
      ) : null}
      {backup.hasData ? <EraseAllCard erase={erase} disabled={busy} /> : null}
    </Screen>
  );
}
