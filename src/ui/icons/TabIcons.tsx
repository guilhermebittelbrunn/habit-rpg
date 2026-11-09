import type { ColorValue } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { TAB_ICON_SIZE } from "../tokens";

export interface TabIconProps {
  color: ColorValue;
  size?: number;
}

const STROKE_WIDTH = 2;

export function TodayIcon({ color, size = TAB_ICON_SIZE }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={5} width={16} height={15} rx={3} stroke={color} strokeWidth={STROKE_WIDTH} />
      <Path d="M4 10h16M9 3v4M15 3v4" stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
      <Circle cx={12} cy={15} r={2} fill={color} />
    </Svg>
  );
}

export function InsightIcon({ color, size = TAB_ICON_SIZE }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3l7.6 5.5-2.9 9H7.3l-2.9-9L12 3z"
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        strokeLinejoin="round"
      />
      <Path d="M12 8l3.3 2.4-1.3 3.8h-4l-1.3-3.8L12 8z" fill={color} />
    </Svg>
  );
}

export function ProfileIcon({ color, size = TAB_ICON_SIZE }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={STROKE_WIDTH} />
      <Path
        d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
      />
    </Svg>
  );
}
