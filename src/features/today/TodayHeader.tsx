import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { Energy } from "@/engine/types";
import type { ProgramSummary } from "@/engine/xp";
import { Pill } from "@/ui/components/Pill";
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
      <Pill
        icon={<FlameIcon color={colors.accent} size={PILL_ICON_SIZE} />}
        label={String(overallStreak)}
        accessibilityLabel={t("today.header.streakA11y", { count: overallStreak })}
      />
      <Pill
        icon={<TrophyIcon color={colors.gold} />}
        label={t("today.header.level", { level: level.level })}
        accessibilityLabel={t("today.header.levelA11y", { level: level.level })}
      />
      <Pill
        icon={<StarIcon color={colors.accent} />}
        label={t("today.header.totalXp", { xp: totalXp })}
        accessibilityLabel={t("today.header.totalXpA11y", { xp: totalXp })}
      />
      {canCheckIn ? (
        <Pill
          icon={energy ? <EnergyIcon level={energy} color={colors.accent} size={PILL_ICON_SIZE} /> : null}
          label={energyLabel}
          tone={difficult ? "accent" : "default"}
          accessibilityLabel={
            energy ? t("today.header.energyA11y", { energy: energyLabel }) : t("today.header.energyEmptyA11y")
          }
          onPress={onOpenCheckin}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2] },
});
