import { router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { ReminderIntroCard } from "@/features/reminders/ReminderIntroCard";
import { useReminderPrompt } from "@/features/reminders/useReminderPrompt";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { IconTile } from "@/ui/components/IconTile";
import { Reveal } from "@/ui/components/Reveal";
import { Screen } from "@/ui/components/Screen";
import { BellIcon } from "@/ui/icons/OnboardingIcons";
import { colors, space } from "@/ui/tokens";

export default function ReminderPermissionScreen() {
  const { t } = useTranslation();
  const prompt = useReminderPrompt();
  const leavingRef = useRef(false);

  function goToToday() {
    if (leavingRef.current) return;
    leavingRef.current = true;
    if (router.canDismiss()) router.dismissAll();
    router.replace("/today");
  }

  async function handleEnable() {
    if ((await prompt.enable()) !== null) goToToday();
  }

  const footer = (
    <>
      <Button label={t("notifPermission.enable")} loading={prompt.isRequesting} onPress={handleEnable} />
      <Button
        variant="ghost"
        label={t("notifPermission.skip")}
        disabled={prompt.isRequesting}
        onPress={goToToday}
      />
    </>
  );

  return (
    <Screen scroll centerContent accessory={<LanguageToggle />} footer={footer}>
      <View style={styles.content}>
        <Reveal index={0} style={styles.text}>
          <IconTile tone="accent">
            <BellIcon color={colors.accent} />
          </IconTile>
          <AppText variant="title" accessibilityRole="header">
            {t("notifPermission.title")}
          </AppText>
          <AppText tone="muted">{t("notifPermission.body")}</AppText>
        </Reveal>
        <Reveal index={1}>
          <ReminderIntroCard />
        </Reveal>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: space[6] },
  text: { gap: space[3] },
});
