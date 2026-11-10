import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { PROGRAM_DAYS } from "@/engine/constants";
import { ATTRIBUTES, type AttributeInsight } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { RadarChart, type RadarLayer } from "@/ui/components/RadarChart";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors, space } from "@/ui/tokens";
import { ChartLegend, type LegendItem, LineSwatch } from "./ChartLegend";
import { radarSize } from "./radarSize";
import { useInsightText } from "./useInsightText";

export interface AttributeCardProps {
  attributes: AttributeInsight;
  /** Value at the outer ring. */
  max: number;
}

export function AttributeCard({ attributes, max }: AttributeCardProps) {
  const { t } = useTranslation();
  const text = useInsightText();
  const { width } = useWindowDimensions();
  const { day1, current, projection } = attributes;
  const finished = projection === null;
  const lines = text.attributeLines(attributes);

  const layers: RadarLayer[] = [
    { key: "day1", values: ATTRIBUTES.map((attribute) => day1[attribute]), variant: "outline" },
    ...(projection
      ? [
          {
            key: "projection",
            values: ATTRIBUTES.map((attribute) => projection[attribute]),
            variant: "dashed" as const,
          },
        ]
      : []),
  ];
  const legend: LegendItem[] = [
    { key: "day1", label: t("insight.attributes.legendDay1"), swatch: <LineSwatch variant="outline" /> },
    {
      key: "current",
      label: t(finished ? "insight.attributes.legendFinal" : "insight.attributes.legendNow"),
      swatch: <LineSwatch variant="filled" />,
    },
    ...(finished
      ? []
      : [
          {
            key: "projection",
            label: t("insight.attributes.legendProjection", { day: PROGRAM_DAYS }),
            swatch: <LineSwatch variant="dashed" />,
          },
        ]),
  ];

  return (
    <Card>
      <SectionLabel>{t("insight.attributes.label")}</SectionLabel>
      <View style={styles.radar}>
        <RadarChart
          axes={ATTRIBUTES.map((attribute) => ({
            key: attribute,
            label: t(`attributes.${attribute}`),
            value: current[attribute],
          }))}
          layers={layers}
          max={max}
          size={radarSize(width)}
          accessibilityLabel={text.attributeRadarA11y(lines)}
        />
      </View>
      <ChartLegend items={legend} />
      <View style={styles.lines}>
        {lines.map((line) => (
          <View
            key={line.attribute}
            style={styles.line}
            accessible
            accessibilityLabel={line.accessibilityLabel}
          >
            <AppText style={styles.name} numberOfLines={1}>
              {line.name}
            </AppText>
            <AppText variant="bodyStrong">{line.change}</AppText>
            <AppText variant="label" tone="accent">
              {line.gain}
            </AppText>
            {line.projection ? (
              <AppText variant="label" style={styles.projection}>
                {line.projection}
              </AppText>
            ) : null}
          </View>
        ))}
      </View>
      <AppText tone="muted">
        {finished
          ? t("insight.attributes.finished")
          : t("insight.attributes.projectionNote", { day: PROGRAM_DAYS })}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  radar: { alignItems: "center", paddingTop: space[2] },
  lines: { gap: space[2] },
  line: { flexDirection: "row", alignItems: "center", gap: space[2] },
  name: { flex: 1 },
  projection: { color: colors.gold },
});
