import { View } from "react-native";
import Svg, { Circle, Line, Polygon, Text as SvgText } from "react-native-svg";
import {
  colors,
  fonts,
  RADAR_DASH_PATTERN,
  RADAR_DOT_RADIUS,
  RADAR_FILL_OPACITY,
  RADAR_LABEL_GAP,
  RADAR_LABEL_SPACE,
  RADAR_LAYER_STROKE_WIDTH,
  RADAR_RINGS,
  typography,
} from "../tokens";

export interface RadarAxis {
  key: string;
  label: string;
  value: number;
  highlighted?: boolean;
}

export interface RadarLayer {
  key: string;
  /** One value per axis, in the order of `axes`. */
  values: readonly number[];
  variant: "outline" | "dashed";
}

export interface RadarChartProps {
  axes: readonly RadarAxis[];
  /** Value at the outer ring. */
  max: number;
  /** Width; the height follows from it. */
  size: number;
  accessibilityLabel: string;
  /** Extra shapes without dots: outlines go under the main shape, dashed ones over it. */
  layers?: readonly RadarLayer[];
}

const FULL_TURN = 2 * Math.PI;
const TOP = -Math.PI / 2;
// Labels within this horizontal distance of the center are centered on their axis instead of anchored to a side.
const CENTERED_LABEL_TOLERANCE = 1;

interface Point {
  x: number;
  y: number;
}

function toPoints(points: readonly Point[]): string {
  return points.map(({ x, y }) => `${x},${y}`).join(" ");
}

export function RadarChart({ axes, max, size, accessibilityLabel, layers = [] }: RadarChartProps) {
  const fontSize = typography.label.fontSize;
  const radius = Math.max(0, size / 2 - RADAR_LABEL_SPACE);
  const reach = radius + RADAR_LABEL_GAP + fontSize;
  const height = 2 * reach;
  const center: Point = { x: size / 2, y: reach };
  const angleOf = (index: number) => TOP + (FULL_TURN * index) / axes.length;
  const pointAt = (index: number, distance: number): Point => ({
    x: center.x + Math.cos(angleOf(index)) * distance,
    y: center.y + Math.sin(angleOf(index)) * distance,
  });
  const ratio = (value: number) => (max > 0 ? Math.min(1, Math.max(0, value / max)) : 0);
  // Keyed by position: with no room for the radar every ring has radius 0.
  const rings = Array.from({ length: RADAR_RINGS }, (_, ring) => ({
    key: `ring-${ring + 1}`,
    radius: (radius * (ring + 1)) / RADAR_RINGS,
  }));
  const valuePoints = axes.map((axis, index) => pointAt(index, radius * ratio(axis.value)));
  const layerPoints = (layer: RadarLayer) =>
    toPoints(axes.map((_, index) => pointAt(index, radius * ratio(layer.values[index] ?? 0))));
  const outlineLayers = layers.filter((layer) => layer.variant === "outline");
  const dashedLayers = layers.filter((layer) => layer.variant === "dashed");

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Svg width={size} height={height}>
        {rings.map((ring) => (
          <Polygon
            key={ring.key}
            points={toPoints(axes.map((_, index) => pointAt(index, ring.radius)))}
            fill="none"
            stroke={colors.border}
            strokeWidth={1}
          />
        ))}
        {axes.map((axis, index) => {
          const end = pointAt(index, radius);
          return (
            <Line
              key={axis.key}
              x1={center.x}
              y1={center.y}
              x2={end.x}
              y2={end.y}
              stroke={colors.border}
              strokeWidth={1}
            />
          );
        })}
        {outlineLayers.map((layer) => (
          <Polygon
            key={layer.key}
            points={layerPoints(layer)}
            fill="none"
            stroke={colors.textMuted}
            strokeWidth={RADAR_LAYER_STROKE_WIDTH}
          />
        ))}
        <Polygon
          points={toPoints(valuePoints)}
          fill={colors.accent}
          fillOpacity={RADAR_FILL_OPACITY}
          stroke={colors.accent}
          strokeWidth={2}
        />
        {dashedLayers.map((layer) => (
          <Polygon
            key={layer.key}
            points={layerPoints(layer)}
            fill="none"
            stroke={colors.gold}
            strokeWidth={RADAR_LAYER_STROKE_WIDTH}
            strokeDasharray={RADAR_DASH_PATTERN}
          />
        ))}
        {axes.map((axis, index) => {
          const point = valuePoints[index];
          if (!point) return null;
          return (
            <Circle
              key={axis.key}
              cx={point.x}
              cy={point.y}
              r={RADAR_DOT_RADIUS}
              fill={axis.highlighted ? colors.gold : colors.accent}
            />
          );
        })}
        {axes.map((axis, index) => {
          const anchor = pointAt(index, radius + RADAR_LABEL_GAP);
          const dx = anchor.x - center.x;
          const textAnchor = Math.abs(dx) < CENTERED_LABEL_TOLERANCE ? "middle" : dx > 0 ? "start" : "end";
          const below = anchor.y > center.y;
          return (
            <SvgText
              key={axis.key}
              x={anchor.x}
              y={below ? anchor.y + fontSize : anchor.y}
              textAnchor={textAnchor}
              fontFamily={axis.highlighted ? fonts.bodyStrong : fonts.body}
              fontSize={fontSize}
              fill={axis.highlighted ? colors.gold : colors.textMuted}
            >
              {axis.label}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
}
