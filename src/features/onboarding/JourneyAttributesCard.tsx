import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { PROGRAM_DAYS } from "@/engine/constants";
import { ATTRIBUTES, type AttributeScores } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { RadarChart } from "@/ui/components/RadarChart";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
import { ChartLegend, LineSwatch } from "../insight/ChartLegend";
import { radarSize } from "../insight/radarSize";

export interface JourneyAttributesCardProps {
  day1: AttributeScores;
  projection: AttributeScores;
  /** Value at the outer ring. */
  max: number;
}

/** Attributes on Day 1 and where they get by Day 66 doing every quest of the plan. */
export function JourneyAttributesCard({ day1, projection, max }: JourneyAttributesCardProps) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const summary = ATTRIBUTES.map((attribute) =>
    t("journeySummary.radarValueA11y", {
      attribute: t(`attributes.${attribute}`),
      day1: day1[attribute],
      projection: projection[attribute],
    }),
  ).join(", ");

  return (
    <Card style={styles.card}>
      <SectionLabel>{t("journeySummary.attributesLabel")}</SectionLabel>
      <View style={styles.radar}>
        <RadarChart
          axes={ATTRIBUTES.map((attribute) => ({
            key: attribute,
            label: t(`attributes.${attribute}`),
            value: day1[attribute],
          }))}
          layers={[
            {
              key: "projection",
              values: ATTRIBUTES.map((attribute) => projection[attribute]),
              variant: "dashed",
            },
          ]}
          max={max}
          size={radarSize(width)}
          accessibilityLabel={t("journeySummary.radarA11y", { day: PROGRAM_DAYS, summary })}
        />
      </View>
      <ChartLegend
        items={[
          {
            key: "day1",
            label: t("journeySummary.legendDay1"),
            swatch: <LineSwatch variant="filled" />,
          },
          {
            key: "projection",
            label: t("journeySummary.legendProjection", { day: PROGRAM_DAYS }),
            swatch: <LineSwatch variant="dashed" />,
          },
        ]}
      />
      <AppText variant="small" tone="muted">
        {t("journeySummary.projectionNote", { day: PROGRAM_DAYS })}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: space[5], gap: space[3] },
  radar: { alignItems: "center", paddingTop: space[2] },
});
