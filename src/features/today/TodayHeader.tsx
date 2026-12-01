import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { Energy } from "@/engine/types";
import type { ProgramSummary } from "@/engine/xp";
import { AppText } from "@/ui/components/AppText";
import { Pill } from "@/ui/components/Pill";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { ChevronDownIcon } from "@/ui/icons/ChevronIcons";
import { FlameIcon } from "@/ui/icons/QuestIcons";
import { EnergyIcon, StarIcon, TrophyIcon } from "@/ui/icons/TodayIcons";
import { colors, PILL_ICON_SIZE, space } from "@/ui/tokens";

export interface TodayHeaderProps {
  summary: ProgramSummary;
  totalXp: number;
  energy: Energy | null;
  difficult: boolean;
  /** The energy pill shows only when today's check-in is open. */
  canCheckIn: boolean;
  onOpenCheckin(): void;
}

function Stat({
  icon,
  label,
  accessibilityLabel,
}: {
  icon: ReactNode;
  label: string;
  accessibilityLabel: string;
}) {
  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={styles.stat}>
      <View {...hiddenFromAccessibility}>{icon}</View>
      <AppText variant="numeric" tone="muted" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

/** Streak, level and total XP in one quiet line, with the energy check-in at its end. */
export function TodayHeader({
  summary,
  totalXp,
  energy,
  difficult,
  canCheckIn,
  onOpenCheckin,
}: TodayHeaderProps) {
  const { t } = useTranslation();
  const { level, overallStreak } = summary;
  const energyLabel = energy ? t(`today.header.energy.${energy}`) : t("today.header.energyEmpty");

  return (
    <View style={styles.row}>
      <View style={styles.stats}>
        <Stat
          icon={<FlameIcon color={colors.accent} size={PILL_ICON_SIZE} />}
          label={String(overallStreak)}
          accessibilityLabel={t("today.header.streakA11y", { count: overallStreak })}
        />
        <Stat
          icon={<TrophyIcon color={colors.gold} />}
          label={t("today.header.level", { level: level.level })}
          accessibilityLabel={t("today.header.levelA11y", { level: level.level })}
        />
        <Stat
          icon={<StarIcon color={colors.gold} />}
          label={t("today.header.totalXp", { xp: totalXp })}
          accessibilityLabel={t("today.header.totalXpA11y", { xp: totalXp })}
        />
      </View>
      {canCheckIn ? (
        <Pill
          icon={energy ? <EnergyIcon level={energy} color={colors.accent} size={PILL_ICON_SIZE} /> : null}
          label={energyLabel}
          tone={difficult ? "accent" : "default"}
          trailing={<ChevronDownIcon color={colors.textMuted} size={PILL_ICON_SIZE} />}
          accessibilityLabel={
            energy ? t("today.header.energyA11y", { energy: energyLabel }) : t("today.header.energyEmptyA11y")
          }
          onPress={onOpenCheckin}
        />
      ) : null}
    </View>
  );
}

export interface DayProgressProps {
  done: number;
  total: number;
}

/** The day's bar, with the count beside it; the bar reads the count aloud. */
export function DayProgress({ done, total }: DayProgressProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.progress}>
      <View style={styles.bar}>
        <ProgressBar
          value={done / total}
          accessibilityLabel={t("today.header.progressA11y", { done, total })}
        />
      </View>
      <AppText variant="numeric" tone="muted" {...hiddenFromAccessibility}>
        {t("today.header.progressCount", { done, total })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  stats: {
    flexShrink: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: space[3],
    rowGap: space[1],
  },
  stat: { flexDirection: "row", alignItems: "center", gap: space[1] },
  progress: { flexDirection: "row", alignItems: "center", gap: space[3] },
  bar: { flex: 1 },
});
