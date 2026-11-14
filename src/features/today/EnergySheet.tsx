import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { MINIMAL_VERSION_WEEKS } from "@/engine/constants";
import { ENERGY_LEVELS, type Energy } from "@/engine/types";
import { ENERGY_PORTRAIT_CROP, energyPortrait } from "@/features/illustrations/scenes";
import type { ErrorCode } from "@/i18n/errors";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { OptionRow } from "@/ui/components/OptionRow";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { Sheet } from "@/ui/components/Sheet";
import { EnergyIcon } from "@/ui/icons/TodayIcons";
import { colors, ENERGY_PORTRAIT_SIZE, space } from "@/ui/tokens";

export interface EnergySheetProps {
  visible: boolean;
  /** Today's answer, marked when the sheet opens from the header. */
  energy: Energy | null;
  isSaving: boolean;
  errorCode: ErrorCode | null;
  onSelect(energy: Energy): void;
  /** Skip, scrim tap and escape. */
  onSkip(): void;
}

export function EnergySheet({ visible, energy, isSaving, errorCode, onSelect, onSkip }: EnergySheetProps) {
  const { t } = useTranslation();

  return (
    <Sheet
      visible={visible}
      accessibilityLabel={t("today.checkin.sheetA11y")}
      onClose={onSkip}
      dismissible={!isSaving}
    >
      <View style={styles.heading}>
        <AppText variant="label" tone="muted" style={styles.upper}>
          {t("today.checkin.eyebrow")}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          {t("today.checkin.title")}
        </AppText>
      </View>
      <View
        style={styles.options}
        accessibilityRole="radiogroup"
        accessibilityLabel={t("today.checkin.title")}
      >
        {ENERGY_LEVELS.map((level) => {
          const label = t(`today.checkin.levels.${level}`);
          const portrait = energyPortrait(level);
          return (
            <OptionRow
              key={level}
              label={label}
              description={
                level === "low"
                  ? t("today.checkin.descriptions.low", { weeks: MINIMAL_VERSION_WEEKS })
                  : t("today.checkin.descriptions.full")
              }
              leading={
                portrait !== null ? (
                  <CroppedImage
                    source={portrait}
                    crop={ENERGY_PORTRAIT_CROP}
                    size={ENERGY_PORTRAIT_SIZE}
                    round
                  />
                ) : (
                  <View {...hiddenFromAccessibility}>
                    <EnergyIcon level={level} color={colors.accent} />
                  </View>
                )
              }
              selected={level === energy}
              disabled={isSaving}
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
      <Button variant="ghost" label={t("today.checkin.skip")} disabled={isSaving} onPress={onSkip} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  heading: { gap: space[1] + 2 },
  upper: { textTransform: "uppercase" },
  options: { gap: space[2] },
});
