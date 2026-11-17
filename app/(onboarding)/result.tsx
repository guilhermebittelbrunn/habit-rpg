import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { ClassPortrait } from "@/features/illustrations/ClassPortrait";
import { PillarIcon } from "@/features/illustrations/PillarIcon";
import { onboardingScene } from "@/features/illustrations/scenes";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { OnboardingError } from "@/features/onboarding/OnboardingError";
import { OnboardingLoading } from "@/features/onboarding/OnboardingLoading";
import { useProfileResult } from "@/features/onboarding/useProfileResult";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { IllustratedScreen } from "@/ui/components/IllustratedScreen";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { RadarChart } from "@/ui/components/RadarChart";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { CLASS_PORTRAIT_SIZE, colors, RADAR_MAX_SIZE, space } from "@/ui/tokens";

export default function ResultScreen() {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const result = useProfileResult();

  if (result.status === "loading") return <OnboardingLoading scene="result" />;
  if (result.status === "error")
    return <OnboardingError errorCode={result.errorCode} onRetry={result.retry} />;

  const { profile, pillars, scale } = result;
  const focusName = t(`pillars.${profile.focus}`);
  const pillarA11y = pillars.map(({ pillar, value }) =>
    t("onboardingResult.pillarValueA11y", { pillar: t(`pillars.${pillar}`), value }),
  );

  return (
    <IllustratedScreen
      scene={onboardingScene("result")}
      scroll
      title={t("onboardingResult.title")}
      accessory={<LanguageToggle />}
      footer={<Button label={t("onboardingResult.continue")} onPress={() => router.push("/if-then")} />}
    >
      <View style={styles.radar}>
        <RadarChart
          axes={pillars.map(({ pillar, value, isFocus }) => ({
            key: pillar,
            label: t(`pillars.${pillar}`),
            value,
            highlighted: isFocus,
          }))}
          max={scale}
          size={Math.min(width - 2 * space[4], RADAR_MAX_SIZE)}
          accessibilityLabel={t("onboardingResult.radarA11y", { summary: pillarA11y.join(", ") })}
        />
      </View>
      <Card style={styles.focus}>
        <SectionLabel>{t("onboardingResult.focusLabel")}</SectionLabel>
        <AppText variant="heading" style={styles.gold}>
          {focusName}
        </AppText>
        <AppText tone="muted">{t("onboardingResult.focusBody", { pillar: focusName })}</AppText>
      </Card>
      <Card style={styles.resetType}>
        <ClassPortrait type={profile.resetType} size={CLASS_PORTRAIT_SIZE} />
        <View style={styles.resetTypeText}>
          <SectionLabel>{t("onboardingResult.resetTypeLabel")}</SectionLabel>
          <AppText variant="heading">{t(`resetTypes.${profile.resetType}`)}</AppText>
          <AppText tone="muted">{t("onboardingResult.resetTypeBody")}</AppText>
        </View>
      </Card>
      <Card>
        <SectionLabel>{t("onboardingResult.pillarsLabel")}</SectionLabel>
        {pillars.map(({ pillar, value, isFocus }, index) => (
          <View key={pillar} style={styles.pillar}>
            <View style={styles.pillarHeader} importantForAccessibility="no-hide-descendants">
              <View style={styles.pillarName}>
                <PillarIcon pillar={pillar} color={isFocus ? colors.gold : colors.textMuted} />
                <AppText variant={isFocus ? "bodyStrong" : "body"} style={isFocus ? styles.gold : undefined}>
                  {t(`pillars.${pillar}`)}
                </AppText>
              </View>
              <AppText variant="label" tone="muted">
                {value}
              </AppText>
            </View>
            <ProgressBar value={value / scale} accessibilityLabel={pillarA11y[index] ?? ""} />
          </View>
        ))}
      </Card>
    </IllustratedScreen>
  );
}

const styles = StyleSheet.create({
  radar: { alignItems: "center" },
  focus: { borderColor: colors.gold },
  gold: { color: colors.gold },
  resetType: { flexDirection: "row", alignItems: "flex-start", gap: space[3] },
  resetTypeText: { flex: 1, minWidth: 0, gap: space[2] },
  pillar: { gap: space[1] },
  pillarHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pillarName: { flexDirection: "row", alignItems: "center", gap: space[2], flexShrink: 1 },
});
