import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { isMeasuredHealthSource } from "@/engine/health";
import type { HealthSource } from "@/health";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";

export interface HealthSourceCardProps {
  source: HealthSource;
}

export function HealthSourceCard({ source }: HealthSourceCardProps) {
  const { t } = useTranslation();
  const measured = isMeasuredHealthSource(source);
  const value = measured ? t("settings.health.source.appleHealth") : t("settings.health.source.none");

  return (
    <Card>
      <SectionLabel>{t("settings.health.label")}</SectionLabel>
      <View
        style={styles.row}
        accessible
        accessibilityLabel={t("settings.health.sourceA11y", { source: value })}
      >
        <AppText>{t("settings.health.sourceLabel")}</AppText>
        <AppText variant="label" tone="muted">
          {value}
        </AppText>
      </View>
      {measured ? null : <AppText tone="muted">{t("settings.health.notConnectedHint")}</AppText>}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space[3] },
});
