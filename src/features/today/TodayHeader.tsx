import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { ProgramSummary } from "@/engine/xp";
import { AppText } from "@/ui/components/AppText";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { StatTile } from "@/ui/components/StatTile";
import { space } from "@/ui/tokens";

export interface TodayHeaderProps {
  summary: ProgramSummary;
}

export function TodayHeader({ summary }: TodayHeaderProps) {
  const { t } = useTranslation();
  const { level, totalDays, overallStreak } = summary;
  const finished = summary.phase === "after";
  const day = finished ? totalDays : summary.dayNumber;
  const xp = { current: level.levelXp, next: level.nextLevelXp };

  return (
    <View style={styles.row}>
      <StatTile
        label={t("today.header.day")}
        value={t("today.header.dayValue", { day, total: totalDays })}
        accessibilityLabel={
          finished ? t("today.header.finished") : t("today.header.dayA11y", { day, total: totalDays })
        }
      >
        {finished ? (
          <AppText variant="label" tone="accent">
            {t("today.header.finished")}
          </AppText>
        ) : null}
      </StatTile>
      <StatTile
        label={t("today.header.levelLabel")}
        value={String(level.level)}
        accessibilityLabel={t("today.header.level", { level: level.level })}
      >
        <ProgressBar value={xp.current / xp.next} accessibilityLabel={t("today.header.xpA11y", xp)} />
        <AppText variant="label" tone="muted" numberOfLines={2}>
          {t("today.header.xp", xp)}
        </AppText>
      </StatTile>
      <StatTile
        label={t("today.header.streak")}
        value={t("today.header.streakValue", { count: overallStreak })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space[2] },
});
