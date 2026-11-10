import { useTranslation } from "react-i18next";
import { AnchorTimeList } from "@/features/reminders/AnchorTimeList";
import { ReminderPermissionCard } from "@/features/reminders/ReminderPermissionCard";
import { useReminderSettings } from "@/features/reminders/useReminderSettings";
import { LanguagePicker } from "@/features/settings/LanguagePicker";
import { useLanguagePreference } from "@/features/settings/useLanguagePreference";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { Screen } from "@/ui/components/Screen";
import { SectionLabel } from "@/ui/components/SectionLabel";

export default function SettingsScreen() {
  const { t } = useTranslation();
  const languagePreference = useLanguagePreference();
  const reminders = useReminderSettings();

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
    </Screen>
  );
}
