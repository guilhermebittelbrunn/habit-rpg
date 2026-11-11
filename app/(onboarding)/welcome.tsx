import { router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { PROGRAM_DAYS } from "@/engine/constants";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import {
  WELCOME_FIGURE_CROP,
  WELCOME_SKY_FOCUS,
  welcomeFigure,
  welcomeFigureHeight,
  welcomeSky,
} from "@/features/onboarding/welcomeArt";
import { AppText } from "@/ui/components/AppText";
import { CelebrationScreen, type HeroSpace } from "@/ui/components/CelebrationScreen";
import { CharacterFigure } from "@/ui/components/CharacterFigure";
import { SceneSky } from "@/ui/components/SceneSky";
import { REPEAT_PRESS_GUARD_MS, WELCOME_SKY_HEIGHT_RATIO } from "@/ui/tokens";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const { height: windowHeight } = useWindowDimensions();
  const figure = welcomeFigure();
  const lastStartAt = useRef(0);

  function start() {
    const now = Date.now();
    if (now - lastStartAt.current < REPEAT_PRESS_GUARD_MS) return;
    lastStartAt.current = now;
    router.push("/questions");
  }

  function renderFigure(area: HeroSpace) {
    const figureHeight = welcomeFigureHeight(area.height);
    if (figure === null || figureHeight === 0) return null;
    // The feet fade into the text below, as if the character stood on it.
    return (
      <View style={[styles.figureArea, { height: area.height }]}>
        <CharacterFigure
          source={figure}
          crop={WELCOME_FIGURE_CROP}
          height={figureHeight}
          floating
          accessibilityLabel={t("welcome.figureA11y")}
        />
      </View>
    );
  }

  return (
    <CelebrationScreen
      backdrop={
        <SceneSky
          source={welcomeSky()}
          focus={WELCOME_SKY_FOCUS}
          height={Math.round(windowHeight * WELCOME_SKY_HEIGHT_RATIO)}
        />
      }
      overlay={<LanguageToggle />}
      hero={renderFigure}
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
  figureArea: { justifyContent: "flex-end", alignItems: "center" },
  caption: { textAlign: "center" },
});
