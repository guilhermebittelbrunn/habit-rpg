import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { PROGRAM_DAYS } from "@/engine/constants";
import type { CommitmentProgress } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors, PROGRESS_BAR_HEIGHT, space, TARGET_TICK_HEIGHT, TARGET_TICK_WIDTH } from "@/ui/tokens";
import { LONG_DATE_FORMAT } from "../onboarding/journeyDates";
import { calendarDate } from "./useInsightText";

const PERCENT = 100;

export interface CommitmentCardProps {
  commitment: CommitmentProgress;
}

export function CommitmentCard({ commitment }: CommitmentCardProps) {
  const { t } = useTranslation();
  const { percent, targetPercent: target, meetsTarget, finished } = commitment;
  const label = <SectionLabel>{t("insight.commitment.label", { days: PROGRAM_DAYS })}</SectionLabel>;

  if (percent === null) {
    return (
      <Card style={styles.block}>
        {label}
        <AppText tone="muted">{t("insight.commitment.empty")}</AppText>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card style={styles.block}>
        {label}
        <AppText variant="bodyStrong" tone={meetsTarget ? "gold" : "default"}>
          {meetsTarget
            ? t("insight.commitment.kept", { percent })
            : t("insight.commitment.missed", { percent, target })}
        </AppText>
      </Card>
    );
  }

  return (
    <Card style={styles.block}>
      {label}
      <View style={styles.figure} {...hiddenFromAccessibility}>
        <AppText variant="numericLarge" tone={meetsTarget ? "gold" : "default"}>
          {t("insight.commitment.percent", { percent })}
        </AppText>
        <AppText variant="small" tone="muted" style={styles.share}>
          {t("insight.commitment.share", { target })}
        </AppText>
      </View>
      <View>
        <ProgressBar
          value={percent / PERCENT}
          tone={meetsTarget ? "gold" : "accent"}
          accessibilityLabel={t("insight.commitment.barA11y", { percent, target })}
        />
        <View
          style={[styles.tick, { left: `${Math.min(PERCENT, Math.max(0, target))}%` }]}
          {...hiddenFromAccessibility}
        />
      </View>
      <AppText variant="small" tone="muted">
        {t("insight.commitment.until", {
          date: calendarDate(commitment.endDate),
          formatParams: { date: LONG_DATE_FORMAT },
        })}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
  figure: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", columnGap: space[2] },
  share: { flexShrink: 1 },
  // Centered on the target, standing out above and below the bar.
  tick: {
    position: "absolute",
    top: (PROGRESS_BAR_HEIGHT - TARGET_TICK_HEIGHT) / 2,
    width: TARGET_TICK_WIDTH,
    height: TARGET_TICK_HEIGHT,
    marginLeft: -TARGET_TICK_WIDTH / 2,
    borderRadius: TARGET_TICK_WIDTH / 2,
    backgroundColor: colors.text,
  },
});
