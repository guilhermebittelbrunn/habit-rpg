import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { useLanguagePreference } from "@/features/settings/useLanguagePreference";
import { LANGUAGE_FLAGS, LANGUAGE_OPTION_KEYS, type Language } from "@/i18n/languages";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { OptionRow } from "@/ui/components/OptionRow";
import { Pill } from "@/ui/components/Pill";
import { Sheet } from "@/ui/components/Sheet";
import { ChevronDownIcon } from "@/ui/icons/ChevronIcons";
import { colors, PILL_ICON_SIZE, space } from "@/ui/tokens";

/** Flag and short name of the current language; a tap opens a sheet to switch it for the whole app. */
export function LanguageToggle() {
  const { t } = useTranslation();
  const preference = useLanguagePreference();
  const [open, setOpen] = useState(false);
  const optionKey = LANGUAGE_OPTION_KEYS[preference.language];
  const currentName = t(`settings.language.options.${optionKey}`);

  async function choose(language: Language) {
    if (await preference.selectLanguage(language)) setOpen(false);
  }

  return (
    <>
      <Pill
        label={t(`questionnaire.language.short.${optionKey}`)}
        icon={
          <AppText variant="label" importantForAccessibility="no" accessibilityElementsHidden>
            {LANGUAGE_FLAGS[preference.language]}
          </AppText>
        }
        trailing={<ChevronDownIcon color={colors.textMuted} size={PILL_ICON_SIZE} />}
        accessibilityLabel={t("questionnaire.language.toggleA11y", { language: currentName })}
        accessibilityHint={t("questionnaire.language.toggleHint")}
        onPress={() => setOpen(true)}
      />
      <Sheet
        visible={open}
        accessibilityLabel={t("questionnaire.language.sheetA11y")}
        onClose={() => setOpen(false)}
        dismissible={!preference.isSaving}
      >
        <View style={styles.heading}>
          <AppText variant="title" accessibilityRole="header">
            {t("settings.language.label")}
          </AppText>
          <AppText tone="muted">{t("settings.language.hint")}</AppText>
        </View>
        <View
          style={styles.options}
          accessibilityRole="radiogroup"
          accessibilityLabel={t("settings.language.label")}
        >
          {preference.options.map((option) => {
            const name = t(`settings.language.options.${LANGUAGE_OPTION_KEYS[option]}`);
            return (
              <OptionRow
                key={option}
                label={name}
                leading={
                  <AppText importantForAccessibility="no" accessibilityElementsHidden>
                    {LANGUAGE_FLAGS[option]}
                  </AppText>
                }
                selected={option === preference.language}
                disabled={preference.isSaving}
                accessibilityLabel={t("settings.language.a11ySelect", { language: name })}
                onPress={() => void choose(option)}
              />
            );
          })}
        </View>
        {preference.errorCode ? (
          <AppText tone="danger" accessibilityRole="alert">
            {t(`errors.${preference.errorCode}`)}
          </AppText>
        ) : null}
        <Button
          variant="ghost"
          label={t("questionnaire.language.cancel")}
          disabled={preference.isSaving}
          onPress={() => setOpen(false)}
        />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  heading: { gap: space[1] + 2 },
  options: { gap: space[2] },
});
