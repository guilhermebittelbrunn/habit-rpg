import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { DAY_STREAK_MIN_RATE } from "@/engine/constants";
import type { ProfileProgress } from "@/engine/types";
import type { ProgramSummary } from "@/engine/xp";
import { AppText } from "@/ui/components/AppText";
import { StatTile } from "@/ui/components/StatTile";
import { space } from "@/ui/tokens";
import { useProfileText } from "./useProfileText";

const PERCENT = 100;

export interface ProfileStatsProps {
  summary: ProgramSummary;
  progress: ProfileProgress;
}

export function ProfileStats({ summary, progress }: ProfileStatsProps) {
  const { t } = useTranslation();
  const text = useProfileText();

  return (
    <View style={styles.stats}>
      <View style={styles.row}>
        <StatTile
          label={t("profile.streak.label")}
          value={t("profile.streak.value", { count: summary.overallStreak })}
        />
        <StatTile
          label={text.dayLabel}
          value={text.dayValue(progress)}
          accessibilityLabel={text.dayA11y(progress)}
        />
        <StatTile
          label={text.doneLabel}
          value={text.doneValue(progress)}
          accessibilityLabel={text.doneA11y(progress)}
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
