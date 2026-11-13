import { router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import { PROGRAM_DAYS } from "@/engine/constants";
import { DEFAULT_SCENE_FOCUS, onboardingScene } from "@/features/illustrations/scenes";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { AppText } from "@/ui/components/AppText";
import { CelebrationScreen } from "@/ui/components/CelebrationScreen";
import { CelebrationBackdrop } from "@/ui/components/Scene";
import { ONBOARDING_SCENE_ASPECT_RATIO, REPEAT_PRESS_GUARD_MS } from "@/ui/tokens";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const lastStartAt = useRef(0);

  function start() {
    const now = Date.now();
    if (now - lastStartAt.current < REPEAT_PRESS_GUARD_MS) return;
    lastStartAt.current = now;
    router.push("/questions");
  }

  return (
    <CelebrationScreen
      backdrop={
        <CelebrationBackdrop
          source={onboardingScene("welcome")}
          focus={DEFAULT_SCENE_FOCUS}
          veil="graduation"
          aspectRatio={ONBOARDING_SCENE_ASPECT_RATIO}
        />
      }
      overlay={<LanguageToggle />}
      align="start"
      eyebrow={t("welcome.eyebrow", { days: PROGRAM_DAYS })}
      eyebrowTone="accent"
      title={t("welcome.title")}
      body={t("welcome.body")}
      action={{ label: t("welcome.start"), onPress: start }}
      afterAction={
        <AppText variant="small" tone="muted" style={styles.caption}>
          {t("welcome.caption")}
        </AppText>
      }
    />
  );
}

const styles = StyleSheet.create({
  caption: { textAlign: "center" },
});
