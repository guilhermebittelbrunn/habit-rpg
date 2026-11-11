import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { ICON_TILE_ICON_SIZE } from "../tokens";

export interface OnboardingIconProps {
  color: ColorValue;
  size?: number;
}

const BELL_STROKE_WIDTH = 2;

export function BellIcon({ color, size = ICON_TILE_ICON_SIZE }: OnboardingIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4"
        stroke={color}
        strokeWidth={BELL_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
