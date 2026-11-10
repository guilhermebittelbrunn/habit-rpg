import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
import type { EraseAll } from "./useEraseAll";

export interface EraseAllCardProps {
  erase: EraseAll;
  disabled: boolean;
}

export function EraseAllCard({ erase, disabled }: EraseAllCardProps) {
  const { t } = useTranslation();

  function confirmation() {
    if (erase.step === 1) {
      return (
        <View key="first" style={styles.step}>
          <AppText variant="bodyStrong">{t("settings.erase.firstTitle")}</AppText>
          <AppText tone="muted">{t("settings.erase.firstBody")}</AppText>
          <Button variant="danger" label={t("settings.erase.firstConfirm")} onPress={erase.advance} />
          <Button variant="secondary" label={t("settings.erase.cancel")} onPress={erase.cancel} />
        </View>
      );
    }
    // Repeating the first body keeps this text block at least as tall as the one before, so "Cancel" starts at or
    // below the first confirmation: a quick second tap on it never reaches the final button, whatever the line wrap.
    return (
      <View key="second" style={styles.step}>
        <AppText variant="bodyStrong">{t("settings.erase.secondTitle")}</AppText>
        <AppText tone="muted">{t("settings.erase.firstBody")}</AppText>
        <AppText tone="muted">{t("settings.erase.secondBody")}</AppText>
        <Button
          variant="secondary"
          label={t("settings.erase.cancel")}
          disabled={erase.isErasing}
          onPress={erase.cancel}
        />
        <Button
          variant="danger"
          label={t("settings.erase.secondConfirm")}
          loading={erase.isErasing}
          onPress={erase.confirm}
        />
      </View>
    );
  }

  return (
    <Card>
      <SectionLabel>{t("settings.erase.label")}</SectionLabel>
      {erase.step === 0 ? (
        <>
          <AppText tone="muted">{t("settings.erase.explanation")}</AppText>
          <Button
            variant="danger"
            label={t("settings.erase.start")}
            disabled={disabled}
            onPress={erase.advance}
          />
        </>
      ) : (
        confirmation()
      )}
      {erase.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${erase.errorCode}`)}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  step: { gap: space[2] },
});
