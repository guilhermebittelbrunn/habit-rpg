import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { onboardingScene } from "@/features/illustrations/scenes";
import { HealthSummaryCard } from "@/features/onboarding/HealthSummaryCard";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { useHealthRead } from "@/features/onboarding/useHealthRead";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { IllustratedScreen } from "@/ui/components/IllustratedScreen";
import { Reveal } from "@/ui/components/Reveal";
import { SectionLabel } from "@/ui/components/SectionLabel";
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
    <IllustratedScreen
      scene={onboardingScene("health")}
      scroll
      title={t("healthRead.title")}
      accessory={<LanguageToggle />}
      footer={footer}
    >
      {health.status === "ready" || health.status === "noData" ? (
        <Reveal index={0}>
          <AppText tone="muted">{t("healthRead.intro")}</AppText>
        </Reveal>
      ) : null}
      {health.status === "loading" ? (
        <View style={styles.loading} accessibilityLiveRegion="polite">
          <ActivityIndicator color={colors.accent} />
          <AppText tone="muted">{t("healthRead.loading")}</AppText>
        </View>
      ) : health.status === "unavailable" ? (
        <Reveal index={1}>
          <Card style={styles.notice}>
            <SectionLabel>{t("healthRead.unavailable.eyebrow")}</SectionLabel>
            <AppText variant="heading" accessibilityRole="header">
              {t("healthRead.unavailable.title")}
            </AppText>
            <AppText tone="muted">{t("healthRead.unavailable.body")}</AppText>
          </Card>
        </Reveal>
      ) : health.status === "noData" ? (
        <Reveal index={1}>
          <Card style={styles.notice}>
            <SectionLabel>{t("healthRead.noData.eyebrow")}</SectionLabel>
            <AppText variant="heading" accessibilityRole="header">
              {t("healthRead.noData.title")}
            </AppText>
            <AppText tone="muted">{t("healthRead.noData.body")}</AppText>
          </Card>
        </Reveal>
      ) : (
        <Reveal index={1}>
          <HealthSummaryCard reading={health.reading} />
        </Reveal>
      )}
    </IllustratedScreen>
  );
}

const styles = StyleSheet.create({
  loading: { flexDirection: "row", alignItems: "center", gap: space[3] },
  notice: { padding: space[5], gap: space[3] },
});
