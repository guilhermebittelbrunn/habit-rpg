import { Tabs } from "expo-router/tabs";
import { useTranslation } from "react-i18next";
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
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        // Inter's line box is taller than the tab bar expects; letting the label shrink clips it on web.
        tabBarLabelStyle: { fontFamily: fonts.bodyStrong, flexShrink: 0 },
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
