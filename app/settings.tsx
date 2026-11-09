import { useTranslation } from "react-i18next";
import { LanguagePicker } from "@/features/settings/LanguagePicker";
import { useLanguagePreference } from "@/features/settings/useLanguagePreference";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { Screen } from "@/ui/components/Screen";
import { SectionLabel } from "@/ui/components/SectionLabel";

export default function SettingsScreen() {
  const { t } = useTranslation();
  const languagePreference = useLanguagePreference();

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
    </Screen>
  );
}
