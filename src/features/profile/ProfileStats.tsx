import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { DAY_STREAK_MIN_RATE } from "@/engine/constants";
import type { ProgramSummary } from "@/engine/xp";
import { AppText } from "@/ui/components/AppText";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { StatTile } from "@/ui/components/StatTile";
import { space } from "@/ui/tokens";

const PERCENT = 100;

export interface ProfileStatsProps {
  summary: ProgramSummary;
  totalXp: number;
}

export function ProfileStats({ summary, totalXp }: ProfileStatsProps) {
  const { t } = useTranslation();
  const { level, overallStreak } = summary;
  const xp = { level: level.level, current: level.levelXp, next: level.nextLevelXp };

  return (
    <View style={styles.stats}>
      <View style={styles.row}>
        <StatTile
          label={t("profile.level.label")}
          value={String(level.level)}
          accessibilityLabel={t("profile.level.a11y", { level: level.level })}
        >
          <ProgressBar
            value={xp.current / xp.next}
            accessibilityLabel={t("profile.level.progressA11y", xp)}
          />
          <AppText variant="label" tone="muted" numberOfLines={2}>
            {t("profile.level.progress", xp)}
          </AppText>
        </StatTile>
        <StatTile label={t("profile.totalXp.label")} value={t("profile.totalXp.value", { xp: totalXp })} />
        <StatTile
          label={t("profile.streak.label")}
          value={t("profile.streak.value", { count: overallStreak })}
        />
      </View>
      <AppText variant="label" tone="muted">
        {t("profile.streak.hint", { percent: Math.round(DAY_STREAK_MIN_RATE * PERCENT) })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { gap: space[2] },
  row: { flexDirection: "row", gap: space[2] },
});
