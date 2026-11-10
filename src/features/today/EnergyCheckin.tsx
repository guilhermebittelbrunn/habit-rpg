import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { ENERGY_LEVELS, type Energy } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { Chip } from "@/ui/components/Chip";
import { space } from "@/ui/tokens";

export interface EnergyCheckinProps {
  energy: Energy | null;
  isSaving: boolean;
  errorCode: ErrorCode | null;
  onSelect(energy: Energy): void;
}

export function EnergyCheckin({ energy, isSaving, errorCode, onSelect }: EnergyCheckinProps) {
  const { t } = useTranslation();

  return (
    <Card>
      {energy === null ? (
        <>
          <AppText variant="bodyStrong">{t("today.checkin.title")}</AppText>
          <AppText tone="muted">{t("today.checkin.hint")}</AppText>
        </>
      ) : (
        <AppText variant="bodyStrong">
          {t("today.checkin.current", { level: t(`today.checkin.levels.${energy}`) })}
        </AppText>
      )}
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={t("today.checkin.title")}>
        {ENERGY_LEVELS.map((level) => {
          const label = t(`today.checkin.levels.${level}`);
          return (
            <Chip
              key={level}
              label={label}
              selected={level === energy}
              disabled={isSaving}
              accessibilityRole="radio"
              accessibilityLabel={t("today.checkin.levelA11y", { level: label })}
              onPress={() => onSelect(level)}
            />
          );
        })}
      </View>
      {errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${errorCode}`)}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
