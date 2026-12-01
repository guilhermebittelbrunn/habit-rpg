import { Tabs } from "expo-router/tabs";
import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import { InsightIcon, ProfileIcon, TodayIcon } from "@/ui/icons/TabIcons";
import { colors, fonts } from "@/ui/tokens";

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
        },
        // Inter's line box is taller than the tab bar expects; letting the label shrink clips it on web.
        tabBarLabelStyle: { fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 0.2, flexShrink: 0 },
        // Tabs are peers: switching between them never animates.
        animation: "none",
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="today"
        options={{
          title: t("tabs.today"),
          tabBarAccessibilityLabel: t("tabs.today"),
          tabBarIcon: ({ color }) => <TodayIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="insight"
        options={{
          title: t("tabs.insight"),
          tabBarAccessibilityLabel: t("tabs.insight"),
          tabBarIcon: ({ color }) => <InsightIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("tabs.profile"),
          tabBarAccessibilityLabel: t("tabs.profile"),
          tabBarIcon: ({ color }) => <ProfileIcon color={color} />,
        }}
      />
    </Tabs>
  );
}
