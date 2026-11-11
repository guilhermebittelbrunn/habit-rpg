import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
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
  const value = t(`settings.health.source.${source}`);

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
      {source === "simulated" ? <AppText tone="muted">{t("settings.health.simulatedHint")}</AppText> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space[3] },
});
