import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { CompanionCard } from "@/features/profile/CompanionCard";
import { ContractMedal } from "@/features/profile/ContractMedal";
import { FormedHabitList } from "@/features/profile/FormedHabitList";
import { PillarList } from "@/features/profile/PillarList";
import { ProfileHeader } from "@/features/profile/ProfileHeader";
import { ProfileStats } from "@/features/profile/ProfileStats";
import { useProfileOverview } from "@/features/profile/useProfileOverview";
import { useProfileText } from "@/features/profile/useProfileText";
import { AppText } from "@/ui/components/AppText";
import { ListGroup, ListRow } from "@/ui/components/ListGroup";
import { Screen } from "@/ui/components/Screen";
import { space } from "@/ui/tokens";

export default function ProfileScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const data = useProfileOverview(today);
  const text = useProfileText();

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;

  const settings = (
    <ListGroup>
      <ListRow role="link" label={t("profile.openSettings")} onPress={() => router.push("/settings")} />
    </ListGroup>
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
    <Screen scroll>
      <View style={styles.sheet}>
        <ProfileHeader
          heading={t("profile.title")}
          summary={data.summary}
          totalXp={data.totalXp}
          tier={data.tier}
          resetType={profile.resetType}
        />
        <CompanionCard stage={data.companion} />
      </View>
      <ProfileStats summary={data.summary} progress={data.progress} />
      {data.keptContract !== null ? <ContractMedal contract={data.keptContract} /> : null}
      <PillarList profile={profile} />
      <FormedHabitList formed={data.formed} meta={text.formedMeta(profile)} />
      {settings}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: space[4] },
});
