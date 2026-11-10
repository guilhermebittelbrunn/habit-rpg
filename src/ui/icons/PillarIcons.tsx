import type { ReactNode } from "react";
import { type ColorValue, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { PILLAR_ICON_SIZE } from "../tokens";

export interface PillarIconProps {
  color: ColorValue;
  size?: number;
  /** Without a label the icon is decorative and hidden from screen readers. */
  accessibilityLabel?: string;
}

const STROKE_WIDTH = 2;

const stroke = (color: ColorValue) =>
  ({
    stroke: color,
    strokeWidth: STROKE_WIDTH,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  }) as const;

function PillarSvg({
  size = PILLAR_ICON_SIZE,
  accessibilityLabel,
  children,
}: Omit<PillarIconProps, "color"> & { children: ReactNode }) {
  const a11y = accessibilityLabel
    ? { accessible: true, accessibilityRole: "image" as const, accessibilityLabel }
    : {
        accessible: false,
        accessibilityElementsHidden: true,
        importantForAccessibility: "no-hide-descendants" as const,
        "aria-hidden": true,
      };
  // The accessibility props live on a View: on the web, Svg forwards unknown props to the DOM and React warns.
  return (
    <View {...a11y}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {children}
      </Svg>
    </View>
  );
}

export function BodyPillarIcon({ color, ...props }: PillarIconProps) {
  return (
    <PillarSvg {...props}>
      <Rect x={5} y={7} width={3} height={10} rx={1} {...stroke(color)} />
      <Rect x={16} y={7} width={3} height={10} rx={1} {...stroke(color)} />
      <Path d="M2 10v4M22 10v4M8 12h8" {...stroke(color)} />
    </PillarSvg>
  );
}

export function MindPillarIcon({ color, ...props }: PillarIconProps) {
  return (
    <PillarSvg {...props}>
      <Path d="M12 4c-2.5 3-2.5 9 0 13c2.5-4 2.5-10 0-13z" {...stroke(color)} />
      <Path d="M12 17c-4 0-7-3-8-7c3.5 0 6.5 2 8 7z" {...stroke(color)} />
      <Path d="M12 17c4 0 7-3 8-7c-3.5 0-6.5 2-8 7z" {...stroke(color)} />
      <Path d="M5 20h14" {...stroke(color)} />
    </PillarSvg>
  );
}

export function RestPillarIcon({ color, ...props }: PillarIconProps) {
  return (
    <PillarSvg {...props}>
      <Path d="M19 15a7.5 7.5 0 1 1-8.5-11a8 8 0 0 0 8.5 11z" {...stroke(color)} />
    </PillarSvg>
  );
}

export function FuelPillarIcon({ color, ...props }: PillarIconProps) {
  return (
    <PillarSvg {...props}>
      <Path d="M5 19c0-8 5-14 14-14c0 9-6 14-14 14z" {...stroke(color)} />
      <Path d="M5 19l9-9" {...stroke(color)} />
    </PillarSvg>
  );
}

export function DrivePillarIcon({ color, ...props }: PillarIconProps) {
  return (
    <PillarSvg {...props}>
      <Path d="M13 3L5 14h6l-1 7l8-11h-6l1-7z" {...stroke(color)} />
    </PillarSvg>
  );
}

export function ConnectionPillarIcon({ color, ...props }: PillarIconProps) {
  return (
    <PillarSvg {...props}>
      <Circle cx={9} cy={12} r={5} {...stroke(color)} />
      <Circle cx={15} cy={12} r={5} {...stroke(color)} />
    </PillarSvg>
  );
}

export function PurposePillarIcon({ color, ...props }: PillarIconProps) {
  return (
    <PillarSvg {...props}>
      <Path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" {...stroke(color)} />
      <Circle cx={12} cy={12} r={1} fill={color} />
    </PillarSvg>
  );
}
