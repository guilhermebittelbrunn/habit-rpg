import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { PROGRAM_DAYS } from "@/engine/constants";
import { ATTRIBUTES, type AttributeInsight } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { RadarChart, type RadarLayer } from "@/ui/components/RadarChart";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { SectionLabel } from "@/ui/components/SectionLabel";
import {
  ATTRIBUTE_GAIN_WIDTH,
  ATTRIBUTE_PROJECTION_WIDTH,
  ATTRIBUTE_VALUE_WIDTH,
  colors,
  space,
} from "@/ui/tokens";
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
  const nowLabel = t(finished ? "insight.attributes.legendFinal" : "insight.attributes.legendNow");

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
    { key: "current", label: nowLabel, swatch: <LineSwatch variant="filled" /> },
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
    <Card style={styles.block}>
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
      <View style={styles.table}>
        <View style={styles.row} {...hiddenFromAccessibility}>
          <View style={styles.name} />
          <AppText variant="smallStrong" tone="muted" numberOfLines={1} style={styles.value}>
            {t("insight.attributes.legendDay1")}
          </AppText>
          <AppText variant="smallStrong" tone="muted" numberOfLines={1} style={styles.value}>
            {nowLabel}
          </AppText>
          <View style={styles.gain} />
          {finished ? null : (
            <AppText variant="smallStrong" tone="gold" numberOfLines={1} style={styles.projection}>
              {t("insight.attributes.columnProjection", { day: PROGRAM_DAYS })}
            </AppText>
          )}
        </View>
        {lines.map((line) => (
          <View
            key={line.attribute}
            style={[styles.row, styles.line]}
            accessible
            accessibilityLabel={line.accessibilityLabel}
          >
            <AppText style={styles.name} numberOfLines={1}>
              {line.name}
            </AppText>
            <AppText variant="numeric" tone="muted" style={styles.value}>
              {String(line.values.day1)}
            </AppText>
            <AppText variant="numeric" style={styles.value}>
              {String(line.values.current)}
            </AppText>
            <AppText variant="numeric" tone="accent" style={styles.gain}>
              {line.gain}
            </AppText>
            {line.values.projection === null ? null : (
              <AppText variant="numeric" tone="gold" style={styles.projection}>
                {String(line.values.projection)}
              </AppText>
            )}
          </View>
        ))}
      </View>
      <AppText variant="small" tone="muted">
        {finished
          ? t("insight.attributes.finished")
          : t("insight.attributes.projectionNote", { day: PROGRAM_DAYS })}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[4] },
  radar: { alignItems: "center" },
  table: { gap: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: space[2], minHeight: space[8] },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  name: { flex: 1, minWidth: 0 },
  value: { width: ATTRIBUTE_VALUE_WIDTH, textAlign: "right" },
  gain: { width: ATTRIBUTE_GAIN_WIDTH, textAlign: "right" },
  projection: { width: ATTRIBUTE_PROJECTION_WIDTH, textAlign: "right" },
});
