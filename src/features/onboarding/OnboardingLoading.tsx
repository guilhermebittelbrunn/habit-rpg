import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { IllustratedScreen } from "@/ui/components/IllustratedScreen";
import { colors } from "@/ui/tokens";
import { type OnboardingScene, onboardingScene } from "../illustrations/scenes";

export interface OnboardingLoadingProps {
  scene: OnboardingScene;
}

/** Spinner over the screen's own backdrop, so the illustration does not blink out while the answers load. */
export function OnboardingLoading({ scene }: OnboardingLoadingProps) {
  const { t } = useTranslation();
  return (
    <IllustratedScreen scene={onboardingScene(scene)}>
      <View style={styles.center} accessibilityLabel={t("common.loading")}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    </IllustratedScreen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
