import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { LANGUAGE_FLAGS, LANGUAGE_OPTION_KEYS, type Language } from "@/i18n/languages";
import { AppText } from "@/ui/components/AppText";
import { Chip } from "@/ui/components/Chip";
import { space } from "@/ui/tokens";

export interface LanguagePickerProps {
  value: Language;
  options: readonly Language[];
  disabled: boolean;
  onSelect: (language: Language) => void;
}

export function LanguagePicker({ value, options, disabled, onSelect }: LanguagePickerProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map((option) => {
        const name = t(`settings.language.options.${LANGUAGE_OPTION_KEYS[option]}`);
        return (
          <Chip
            key={option}
            label={name}
            selected={option === value}
            accessibilityRole="radio"
            disabled={disabled}
            onPress={() => onSelect(option)}
            accessibilityLabel={t("settings.language.a11ySelect", { language: name })}
            leading={
              <AppText importantForAccessibility="no" accessibilityElementsHidden>
                {LANGUAGE_FLAGS[option]}
              </AppText>
            }
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
