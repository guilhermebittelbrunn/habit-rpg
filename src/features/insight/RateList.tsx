import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { CompletionHistory, Pillar } from "@/engine/types";
import { PillarIcon } from "@/features/illustrations/PillarIcon";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors, space } from "@/ui/tokens";
import { type RateLine, useInsightText } from "./useInsightText";

const PERCENT = 100;

export type RateListProps =
  | { kind: "weeks"; history: CompletionHistory }
  | { kind: "pillars"; history: CompletionHistory; focus: Pillar };

interface RateRow extends RateLine {
  key: string;
  ratio: number;
  highlighted: boolean;
  pillar?: Pillar;
}

export function RateList(props: RateListProps) {
  const { t } = useTranslation();
  const text = useInsightText();
  const { history } = props;
  const noClosedDay = history.weeks.length === 0;

  const rows: RateRow[] =
    props.kind === "weeks"
      ? history.weeks.map((week) => ({
          key: `week-${week.weekNumber}`,
          ratio: (week.percent ?? 0) / PERCENT,
          highlighted: false,
          ...text.rate(
            t(week.inProgress ? "insight.rates.weekInProgress" : "insight.rates.week", {
              week: week.weekNumber,
            }),
            week.done,
            week.scheduled,
            week.percent,
            "week",
          ),
        }))
      : history.pillars.map((pillar) => ({
          key: pillar.pillar,
          ratio: (pillar.percent ?? 0) / PERCENT,
          highlighted: pillar.pillar === props.focus,
          pillar: pillar.pillar,
          ...text.rate(
            t(`pillars.${pillar.pillar}`),
            pillar.done,
            pillar.scheduled,
            pillar.percent,
            "pillar",
          ),
        }));

  return (
    <Card>
      <SectionLabel>
        {t(props.kind === "weeks" ? "insight.rates.weeksLabel" : "insight.rates.pillarsLabel")}
      </SectionLabel>
      {noClosedDay ? (
        <AppText tone="muted">{t("insight.rates.empty")}</AppText>
      ) : (
        <>
          {props.kind === "weeks" ? (
            <AppText variant="label" tone="muted">
              {t("insight.rates.note")}
            </AppText>
          ) : null}
          {rows.map((row) => (
            <View key={row.key} style={styles.row}>
              <View style={styles.header} importantForAccessibility="no-hide-descendants" aria-hidden>
                <View style={styles.name}>
                  {row.pillar ? (
                    <PillarIcon
                      pillar={row.pillar}
                      color={row.highlighted ? colors.gold : colors.textMuted}
                    />
                  ) : null}
                  <AppText
                    variant={row.highlighted ? "bodyStrong" : "body"}
                    style={[styles.label, row.highlighted && styles.gold]}
                    numberOfLines={1}
                  >
                    {row.label}
                  </AppText>
                </View>
                <AppText variant="label" tone="muted">
                  {row.value}
                </AppText>
              </View>
              <ProgressBar value={row.ratio} accessibilityLabel={row.accessibilityLabel} />
            </View>
          ))}
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { gap: space[1] },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space[2] },
  name: { flexDirection: "row", alignItems: "center", gap: space[2], flexShrink: 1 },
  label: { flexShrink: 1 },
  gold: { color: colors.gold },
});
