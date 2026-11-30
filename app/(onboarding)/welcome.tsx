import { router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PROGRAM_DAYS } from "@/engine/constants";
import { DEFAULT_SCENE_FOCUS, onboardingScene } from "@/features/illustrations/scenes";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Reveal } from "@/ui/components/Reveal";
import { CelebrationBackdrop } from "@/ui/components/Scene";
import {
  CELEBRATION_HERO_MIN_HEIGHT,
  colors,
  ONBOARDING_SCENE_ASPECT_RATIO,
  REPEAT_PRESS_GUARD_MS,
  SCREEN_GUTTER,
  space,
} from "@/ui/tokens";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const lastStartAt = useRef(0);

  function start() {
    const now = Date.now();
    if (now - lastStartAt.current < REPEAT_PRESS_GUARD_MS) return;
    lastStartAt.current = now;
    router.push("/questions");
  }

  return (
    <View style={styles.root}>
      <CelebrationBackdrop
        source={onboardingScene("welcome")}
        focus={DEFAULT_SCENE_FOCUS}
        veil="graduation"
        aspectRatio={ONBOARDING_SCENE_ASPECT_RATIO}
      />
      <ScrollView
        bounces={false}
        style={styles.fill}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + space[2], paddingBottom: insets.bottom + space[6] },
        ]}
      >
        <View style={styles.toggle}>
          <LanguageToggle />
        </View>
        {/* The art fills the free space above; past it the screen scrolls. */}
        <View style={styles.stage} />
        <View style={styles.text}>
          <Reveal index={0} style={styles.heading}>
            <AppText variant="label" tone="accent" style={styles.eyebrow}>
              {t("welcome.eyebrow", { days: PROGRAM_DAYS })}
            </AppText>
            <AppText variant="display" accessibilityRole="header">
              {t("welcome.title")}
            </AppText>
          </Reveal>
          <Reveal index={1}>
            <AppText tone="muted">{t("welcome.body")}</AppText>
          </Reveal>
        </View>
        <Reveal index={2} style={styles.actions}>
          <Button label={t("welcome.start")} onPress={start} />
          <AppText variant="small" tone="muted" style={styles.caption}>
            {t("welcome.caption")}
          </AppText>
        </Reveal>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: SCREEN_GUTTER, gap: space[6] },
  toggle: { flexDirection: "row", justifyContent: "flex-end" },
  stage: { flexGrow: 1, minHeight: CELEBRATION_HERO_MIN_HEIGHT },
  text: { gap: space[3] },
  heading: { gap: space[2] },
  eyebrow: { textTransform: "uppercase" },
  actions: { gap: space[3] },
  caption: { textAlign: "center" },
});
