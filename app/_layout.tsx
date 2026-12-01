import "@/i18n";
import { DarkTheme, router, Stack, type Theme, ThemeProvider } from "expo-router";
import { HeaderBackButton } from "expo-router/react-navigation";
import { StatusBar } from "expo-status-bar";
import { useTranslation } from "react-i18next";
import { Platform, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AppOpening } from "@/features/app/AppOpening";
import { BootError } from "@/features/app/BootError";
import { useAppBootstrap } from "@/features/app/useAppBootstrap";
import { CelebrationHost } from "@/features/celebrations/CelebrationHost";
import { useReminderSync } from "@/features/reminders/useReminderSync";
import { colors, fonts } from "@/ui/tokens";

const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
    notification: colors.accent,
  },
};

export default function RootLayout() {
  const bootstrap = useAppBootstrap();
  const { t } = useTranslation();
  useReminderSync(bootstrap.status === "ready");

  if (bootstrap.status === "loading") return <AppOpening />;
  if (bootstrap.errorCode) return <BootError errorCode={bootstrap.errorCode} onRetry={bootstrap.retry} />;

  return (
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
            headerTitleStyle: { fontFamily: fonts.bodyStrong },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false, title: t("common.appName") }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t("common.appName") }} />
          <Stack.Screen name="(onboarding)" options={{ headerShown: false, title: t("common.appName") }} />
          <Stack.Screen name="review" options={{ headerShown: false, title: t("review.screenTitle") }} />
          <Stack.Screen name="quest" options={{ headerShown: false, title: t("quest.screenTitle") }} />
          <Stack.Screen name="journey" options={{ headerShown: false, title: t("journeyMap.title") }} />
          <Stack.Screen
            name="cycle-end"
            options={{ headerShown: false, title: t("milestones.cycleEnd.screenTitle") }}
          />
          <Stack.Screen
            name="settings"
            options={{
              title: t("settings.title"),
              // The web back button appends an untranslated ", back" to its label; iOS uses the native one.
              headerLeft:
                Platform.OS === "web"
                  ? ({ tintColor, href, canGoBack }) =>
                      canGoBack ? (
                        <HeaderBackButton
                          tintColor={tintColor}
                          href={href}
                          accessibilityLabel={t("common.back")}
                          onPress={() => router.back()}
                        />
                      ) : null
                  : undefined,
            }}
          />
        </Stack>
        <CelebrationHost />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.background } });
