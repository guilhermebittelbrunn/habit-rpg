import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { DAY_STREAK_MIN_RATE } from "@/engine/constants";
import type { ContractOption, StreakContract } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { OptionRow } from "@/ui/components/OptionRow";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";

const PERCENT = 100;

export interface ContractOptionsProps {
  options: readonly ContractOption[];
  selected: StreakContract | null;
  disabled: boolean;
  onSelect(days: StreakContract): void;
}

export function ContractOptions({ options, selected, disabled, onSelect }: ContractOptionsProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.section}>
      <View style={styles.text}>
        <SectionLabel>{t("contract.streakLabel")}</SectionLabel>
        <AppText tone="muted">
          {t("contract.streakIntro", { percent: Math.round(DAY_STREAK_MIN_RATE * PERCENT) })}
        </AppText>
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel={t("contract.streakLabel")} style={styles.list}>
        {options.map(({ days, xp }) => (
          <OptionRow
            key={days}
            label={t("contract.option", { count: days })}
            description={t("contract.optionBonus", { xp })}
            accessibilityLabel={t("contract.optionA11y", { count: days, xp })}
            selected={days === selected}
            disabled={disabled}
            onPress={() => onSelect(days)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  text: { gap: space[1] },
  list: { gap: space[2] },
});
