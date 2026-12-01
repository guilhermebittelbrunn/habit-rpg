import { useTranslation } from "react-i18next";
import { LANGUAGE_FLAGS, LANGUAGE_OPTION_KEYS, type Language } from "@/i18n/languages";
import { AppText } from "@/ui/components/AppText";
import { ListGroup, ListRow } from "@/ui/components/ListGroup";

export interface LanguagePickerProps {
  value: Language;
  options: readonly Language[];
  disabled: boolean;
  onSelect: (language: Language) => void;
}

/** The app's languages as radio rows of one group, the chosen one checked. */
export function LanguagePicker({ value, options, disabled, onSelect }: LanguagePickerProps) {
  const { t } = useTranslation();
  return (
    <ListGroup
      label={t("settings.language.label")}
      footer={t("settings.language.hint")}
      groupRole="radiogroup"
    >
      {options.map((option) => {
        const name = t(`settings.language.options.${LANGUAGE_OPTION_KEYS[option]}`);
        const selected = option === value;
        return (
          <ListRow
            key={option}
            role="radio"
            label={name}
            selected={selected}
            disabled={disabled}
            haptic={selected ? undefined : "selection"}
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
    </ListGroup>
  );
}
