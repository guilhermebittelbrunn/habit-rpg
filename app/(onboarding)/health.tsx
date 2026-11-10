import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { HealthSummaryCard } from "@/features/onboarding/HealthSummaryCard";
import { useHealthRead } from "@/features/onboarding/useHealthRead";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { Screen } from "@/ui/components/Screen";
import { colors, space } from "@/ui/tokens";

export default function HealthScreen() {
  const { t } = useTranslation();
  const health = useHealthRead();

  const footer = (
    <Button
      label={t("healthRead.continue")}
      disabled={health.status === "loading"}
      onPress={() => router.push("/result")}
    />
  );

  return (
    <Screen scroll title={t("healthRead.title")} footer={footer}>
      <AppText>{t("healthRead.intro")}</AppText>
      <AppText variant="label" tone="muted">
        {t("healthRead.simulated")}
      </AppText>
      {health.status === "loading" ? (
        <View style={styles.loading} accessibilityLiveRegion="polite">
          <ActivityIndicator color={colors.accent} />
          <AppText tone="muted">{t("healthRead.loading")}</AppText>
        </View>
      ) : health.status === "noData" ? (
        <Card>
          <AppText variant="bodyStrong">{t("healthRead.noData.title")}</AppText>
          <AppText tone="muted">{t("healthRead.noData.body")}</AppText>
        </Card>
      ) : (
        <HealthSummaryCard reading={health.reading} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { flexDirection: "row", alignItems: "center", gap: space[3] },
});
