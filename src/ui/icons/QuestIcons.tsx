import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { QUEST_CHECK_ICON_SIZE } from "../tokens";

export interface QuestIconProps {
  color: ColorValue;
  size?: number;
}

const CHECK_STROKE_WIDTH = 2.5;
const UNDO_STROKE_WIDTH = 2;

export function FlameIcon({ color, size = QUEST_CHECK_ICON_SIZE }: QuestIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-3 1.5-4.5 2.5-6c.5 2 1.5 3 2.5 3c0-3-1-5 0-8z" />
    </Svg>
  );
}

export function CheckIcon({ color, size = QUEST_CHECK_ICON_SIZE }: QuestIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke={color}
        strokeWidth={CHECK_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function UndoIcon({ color, size = QUEST_CHECK_ICON_SIZE }: QuestIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"
        stroke={color}
        strokeWidth={UNDO_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MinusIcon({ color, size = QUEST_CHECK_ICON_SIZE }: QuestIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 12h12" stroke={color} strokeWidth={CHECK_STROKE_WIDTH} strokeLinecap="round" />
    </Svg>
  );
}
