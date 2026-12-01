import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { JourneyRegion, JourneyTrail } from "@/features/journey/JourneyRegion";
import { useJourney } from "@/features/journey/useJourney";
import { useJourneyText } from "@/features/journey/useJourneyText";
import { useMilestoneText } from "@/features/milestones/useMilestoneText";
import { leaveTo } from "@/features/quest/leave";
import { AppText } from "@/ui/components/AppText";
import { IconButton } from "@/ui/components/IconButton";
import { Screen } from "@/ui/components/Screen";
import { ChevronLeftIcon } from "@/ui/icons/ChevronIcons";
import { colors, space } from "@/ui/tokens";

export default function JourneyScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const data = useJourney(today);
  const text = useJourneyText();
  const milestoneText = useMilestoneText();

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;

  const header = (eyebrow?: string) => (
    <View style={styles.header}>
      <IconButton filled accessibilityLabel={t("common.back")} onPress={() => leaveTo("/insight")}>
        <ChevronLeftIcon color={colors.text} />
      </IconButton>
      <View style={styles.titles}>
        {eyebrow ? (
          <AppText variant="label" tone="accent" style={styles.upper}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="title" accessibilityRole="header">
          {text.title}
        </AppText>
      </View>
    </View>
  );

  if (data.status === "no_program") {
    return (
      <Screen>
        {header()}
        <AppText tone="muted">{text.empty}</AppText>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      {header(milestoneText.dayLabel(data.day))}
      <View>
        {data.view.regions.map((region, index) => (
          <Fragment key={region.phase}>
            {index > 0 ? <JourneyTrail walked={data.view.regions[index - 1]?.status === "done"} /> : null}
            <JourneyRegion region={region} dayNumber={data.day.dayNumber} tier={data.tier} />
          </Fragment>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: space[3] },
  titles: { flex: 1, minWidth: 0, gap: space[1] },
  upper: { textTransform: "uppercase" },
});
