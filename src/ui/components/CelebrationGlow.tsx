import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";
import { easeOut, useReducedMotion } from "../motion";
import {
  CELEBRATION_GLOW_ACCENT_OPACITY,
  CELEBRATION_GLOW_END_AT,
  CELEBRATION_GLOW_GOLD_AT,
  CELEBRATION_GLOW_GOLD_OPACITY,
  CELEBRATION_GLOW_SIZE,
  CELEBRATION_RAY_DEGREES,
  CELEBRATION_RAY_OPACITY,
  CELEBRATION_RAYS,
  CELEBRATION_RAYS_FADE_AT,
  CELEBRATION_RAYS_SIZE,
  CELEBRATION_RAYS_TURN_MS,
  colors,
  ENTER_MS,
} from "../tokens";
import { hiddenFromAccessibility, useGradientId } from "./Scene";

const FULL_TURN = 360;
const RADIANS = Math.PI / 180;

// A CSS circle gradient reaches the box's corner, so its stops are fractions of the half-diagonal, not of the side.
const reachOf = (size: number) => (size / 2) * Math.SQRT2;

function raySector(index: number): string {
  const center = CELEBRATION_RAYS_SIZE / 2;
  const reach = reachOf(CELEBRATION_RAYS_SIZE);
  const from = ((index * FULL_TURN) / CELEBRATION_RAYS) * RADIANS;
  const to = from + CELEBRATION_RAY_DEGREES * RADIANS;
  const point = (angle: number) => `${center + reach * Math.sin(angle)} ${center - reach * Math.cos(angle)}`;
  return `M${center} ${center} L${point(from)} A${reach} ${reach} 0 0 1 ${point(to)} Z`;
}

const RAY_PATHS = Array.from({ length: CELEBRATION_RAYS }, (_, index) => raySector(index));

/**
 * Warm glow and slowly turning gold rays, centered on the parent. Both fade in first, under the hero; the rays
 * stand still with reduce motion. Decorative.
 */
export function CelebrationGlow() {
  const reducedMotion = useReducedMotion();
  const shown = useSharedValue(0);
  const turn = useSharedValue(0);
  const glowId = useGradientId("glow");
  const rayId = useGradientId("ray");

  useEffect(() => {
    shown.set(withTiming(1, { duration: ENTER_MS, easing: easeOut }));
    return () => cancelAnimation(shown);
  }, [shown]);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(turn);
      turn.set(0);
      return;
    }
    turn.set(0);
    turn.set(
      withRepeat(withTiming(FULL_TURN, { duration: CELEBRATION_RAYS_TURN_MS, easing: Easing.linear }), -1),
    );
    return () => cancelAnimation(turn);
  }, [reducedMotion, turn]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const turnStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const glowCenter = CELEBRATION_GLOW_SIZE / 2;
  const rayCenter = CELEBRATION_RAYS_SIZE / 2;

  return (
    <Animated.View style={[styles.anchor, fadeStyle]} {...hiddenFromAccessibility}>
      <Svg style={styles.glow} width={CELEBRATION_GLOW_SIZE} height={CELEBRATION_GLOW_SIZE}>
        <Defs>
          <RadialGradient
            id={glowId}
            cx={glowCenter}
            cy={glowCenter}
            r={reachOf(CELEBRATION_GLOW_SIZE)}
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset={0} stopColor={colors.accent} stopOpacity={CELEBRATION_GLOW_ACCENT_OPACITY} />
            <Stop
              offset={CELEBRATION_GLOW_GOLD_AT}
              stopColor={colors.gold}
              stopOpacity={CELEBRATION_GLOW_GOLD_OPACITY}
            />
            <Stop offset={CELEBRATION_GLOW_END_AT} stopColor={colors.background} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={glowCenter} cy={glowCenter} r={glowCenter} fill={`url(#${glowId})`} />
      </Svg>
      <Animated.View style={[styles.rays, turnStyle]}>
        <Svg width={CELEBRATION_RAYS_SIZE} height={CELEBRATION_RAYS_SIZE}>
          <Defs>
            <RadialGradient
              id={rayId}
              cx={rayCenter}
              cy={rayCenter}
              r={reachOf(CELEBRATION_RAYS_SIZE)}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset={0} stopColor={colors.gold} stopOpacity={CELEBRATION_RAY_OPACITY} />
              <Stop offset={CELEBRATION_RAYS_FADE_AT} stopColor={colors.gold} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          {RAY_PATHS.map((path) => (
            <Path key={path} d={path} fill={`url(#${rayId})`} />
          ))}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: 0,
    height: 0,
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  },
  glow: {
    position: "absolute",
    left: -CELEBRATION_GLOW_SIZE / 2,
    top: -CELEBRATION_GLOW_SIZE / 2,
  },
  rays: {
    position: "absolute",
    left: -CELEBRATION_RAYS_SIZE / 2,
    top: -CELEBRATION_RAYS_SIZE / 2,
    width: CELEBRATION_RAYS_SIZE,
    height: CELEBRATION_RAYS_SIZE,
  },
});
