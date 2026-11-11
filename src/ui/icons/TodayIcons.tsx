import type { ColorValue } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { colors, ENERGY_ICON_SIZE, PILL_ICON_SIZE } from "../tokens";

export interface TodayIconProps {
  color: ColorValue;
  size?: number;
}

const TROPHY_STROKE_WIDTH = 2;

export function TrophyIcon({ color, size = PILL_ICON_SIZE }: TodayIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"
        stroke={color}
        strokeWidth={TROPHY_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function StarIcon({ color, size = PILL_ICON_SIZE }: TodayIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" />
    </Svg>
  );
}

const ENERGY_BARS = [
  { x: 4, y: 14, height: 6 },
  { x: 10, y: 9, height: 11 },
  { x: 16, y: 4, height: 16 },
] as const;

const ENERGY_FILLED_BARS = { low: 1, normal: 2, high: 3 } as const;

export interface EnergyIconProps extends TodayIconProps {
  level: keyof typeof ENERGY_FILLED_BARS;
}

/** Three rising bars, lit up to the energy level. */
export function EnergyIcon({ level, color, size = ENERGY_ICON_SIZE }: EnergyIconProps) {
  const filled = ENERGY_FILLED_BARS[level];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {ENERGY_BARS.map((bar, index) => (
        <Rect
          key={bar.x}
          x={bar.x}
          y={bar.y}
          width={4}
          height={bar.height}
          rx={1}
          fill={index < filled ? color : colors.border}
        />
      ))}
    </Svg>
  );
}
