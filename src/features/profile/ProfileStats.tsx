import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { DAY_STREAK_MIN_RATE } from "@/engine/constants";
import type { ProfileProgress } from "@/engine/types";
import type { ProgramSummary } from "@/engine/xp";
import { AppText } from "@/ui/components/AppText";
import { FlameIcon } from "@/ui/icons/QuestIcons";
import { colors, radius, space } from "@/ui/tokens";
import { useProfileText } from "./useProfileText";

const PERCENT = 100;
const FLAME_SIZE = 18;

interface StatProps {
  value: string;
  label: string;
  accessibilityLabel: string;
  icon?: ReactNode;
}

function Stat({ value, label, accessibilityLabel, icon }: StatProps) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={accessibilityLabel}>
      <View style={styles.value}>
        {icon}
        <AppText variant="numericLarge" numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </AppText>
      </View>
      <AppText variant="small" tone="muted" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

export interface ProfileStatsProps {
  summary: ProgramSummary;
  progress: ProfileProgress;
}

/** Streak, program day and quests done on one line, split by thin rules, with the streak rule under it. */
export function ProfileStats({ summary, progress }: ProfileStatsProps) {
  const { t } = useTranslation();
  const text = useProfileText();
  const streak = summary.overallStreak;

  return (
    <View style={styles.section}>
      <View style={styles.line}>
        <Stat
          icon={<FlameIcon color={colors.accent} size={FLAME_SIZE} />}
          value={t("profile.streak.number", { value: streak })}
          label={t("profile.streak.statLabel")}
          accessibilityLabel={`${t("profile.streak.label")}: ${t("profile.streak.value", { count: streak })}`}
        />
        <View style={styles.rule} />
        <Stat
          value={text.dayValue(progress)}
          label={text.dayLabel}
          accessibilityLabel={text.dayA11y(progress)}
        />
        <View style={styles.rule} />
        <Stat
          value={text.doneValue(progress)}
          label={text.doneLabel}
          accessibilityLabel={text.doneA11y(progress)}
        />
      </View>
      <AppText variant="small" tone="muted" style={styles.hint}>
        {t("profile.streak.hint", { percent: Math.round(DAY_STREAK_MIN_RATE * PERCENT) })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[2] },
  line: {
    flexDirection: "row",
    alignItems: "stretch",
    paddingVertical: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  stat: { flex: 1, minWidth: 0, alignItems: "center", gap: space[1], paddingHorizontal: space[2] },
  value: { flexDirection: "row", alignItems: "center", gap: space[1] },
  rule: { width: StyleSheet.hairlineWidth, backgroundColor: colors.borderStrong },
  hint: { paddingHorizontal: space[4] },
});
