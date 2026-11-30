import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { ListBlock, ListGroup, ListRow } from "@/ui/components/ListGroup";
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
        <ListBlock key="first">
          <AppText variant="heading">{t("settings.erase.firstTitle")}</AppText>
          <AppText tone="muted">{t("settings.erase.firstBody")}</AppText>
          <View style={styles.actions}>
            <Button variant="danger" label={t("settings.erase.firstConfirm")} onPress={erase.advance} />
            <Button variant="secondary" label={t("settings.erase.cancel")} onPress={erase.cancel} />
          </View>
        </ListBlock>
      );
    }
    // Repeating the first body keeps this text block at least as tall as the one before, so "Cancel" starts at or
    // below the first confirmation: a quick second tap on it never reaches the final button, whatever the line wrap.
    return (
      <ListBlock key="second">
        <AppText variant="heading">{t("settings.erase.secondTitle")}</AppText>
        <AppText tone="muted">{t("settings.erase.firstBody")}</AppText>
        <AppText tone="muted">{t("settings.erase.secondBody")}</AppText>
        <View style={styles.actions}>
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
      </ListBlock>
    );
  }

  return (
    <ListGroup
      label={t("settings.erase.label")}
      footer={erase.step === 0 ? t("settings.erase.explanation") : undefined}
    >
      {erase.step === 0 ? (
        <ListRow
          key="start"
          tone="danger"
          label={t("settings.erase.start")}
          disabled={disabled}
          haptic="light"
          onPress={erase.advance}
        />
      ) : (
        confirmation()
      )}
      {erase.errorCode ? (
        <ListBlock key="error">
          <AppText tone="danger" accessibilityRole="alert">
            {t(`errors.${erase.errorCode}`)}
          </AppText>
        </ListBlock>
      ) : null}
    </ListGroup>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space[2], marginTop: space[1] },
});
