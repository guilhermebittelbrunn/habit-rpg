import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Line, Rect } from "react-native-svg";
import { AppText } from "@/ui/components/AppText";
import {
  colors,
  LEGEND_SWATCH_SIZE,
  RADAR_DASH_PATTERN,
  RADAR_FILL_OPACITY,
  RADAR_LAYER_STROKE_WIDTH,
  space,
} from "@/ui/tokens";

export interface LegendItem {
  key: string;
  label: string;
  swatch: ReactNode;
}

export interface ChartLegendProps {
  items: readonly LegendItem[];
}

export type LineSwatchVariant = "outline" | "filled" | "dashed";

const LINE_SWATCH_WIDTH = 2 * LEGEND_SWATCH_SIZE;

/** The stroke of one radar shape, drawn the same way the radar draws it. */
export function LineSwatch({ variant }: { variant: LineSwatchVariant }) {
  const middle = LEGEND_SWATCH_SIZE / 2;
  if (variant === "filled") {
    return (
      <Svg width={LINE_SWATCH_WIDTH} height={LEGEND_SWATCH_SIZE}>
        <Rect
          x={RADAR_LAYER_STROKE_WIDTH / 2}
          y={RADAR_LAYER_STROKE_WIDTH / 2}
          width={LINE_SWATCH_WIDTH - RADAR_LAYER_STROKE_WIDTH}
          height={LEGEND_SWATCH_SIZE - RADAR_LAYER_STROKE_WIDTH}
          fill={colors.accent}
          fillOpacity={RADAR_FILL_OPACITY}
          stroke={colors.accent}
          strokeWidth={RADAR_LAYER_STROKE_WIDTH}
        />
      </Svg>
    );
  }
  return (
    <Svg width={LINE_SWATCH_WIDTH} height={LEGEND_SWATCH_SIZE}>
      <Line
        x1={0}
        y1={middle}
        x2={LINE_SWATCH_WIDTH}
        y2={middle}
        stroke={variant === "dashed" ? colors.gold : colors.textMuted}
        strokeWidth={RADAR_LAYER_STROKE_WIDTH}
        strokeDasharray={variant === "dashed" ? RADAR_DASH_PATTERN : undefined}
      />
    </Svg>
  );
}

export function ChartLegend({ items }: ChartLegendProps) {
  return (
    <View style={styles.legend}>
      {items.map((item) => (
        <View key={item.key} style={styles.item}>
          {item.swatch}
          <AppText variant="label" tone="muted">
            {item.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: space[4], rowGap: space[2] },
  item: { flexDirection: "row", alignItems: "center", gap: space[2] },
});
