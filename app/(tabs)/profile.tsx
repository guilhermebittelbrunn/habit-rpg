import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { FormedHabitList } from "@/features/profile/FormedHabitList";
import { ProfileStats } from "@/features/profile/ProfileStats";
import { useProfileOverview } from "@/features/profile/useProfileOverview";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { Screen } from "@/ui/components/Screen";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors } from "@/ui/tokens";

export default function ProfileScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const data = useProfileOverview(today);

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;

  const settings = (
    <Button variant="secondary" label={t("profile.openSettings")} onPress={() => router.push("/settings")} />
  );

  if (data.status === "no_program")
    return (
      <Screen title={t("profile.title")}>
        <AppText tone="muted">{t("profile.empty")}</AppText>
        {settings}
      </Screen>
    );

  const { profile } = data;
  return (
    <Screen scroll title={t("profile.title")}>
      <ProfileStats summary={data.summary} totalXp={data.totalXp} />
      <Card>
        <SectionLabel>{t("profile.resetType.label")}</SectionLabel>
        <AppText variant="heading">{t(`resetTypes.${profile.resetType}`)}</AppText>
      </Card>
      <Card style={styles.focus}>
        <SectionLabel>{t("profile.focus.label")}</SectionLabel>
        <AppText variant="heading" style={styles.gold}>
          {t(`pillars.${profile.focus}`)}
        </AppText>
      </Card>
      <FormedHabitList formed={data.formed} />
      {settings}
    </Screen>
  );
}

const styles = StyleSheet.create({
  focus: { borderColor: colors.gold },
  gold: { color: colors.gold },
});
