import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";
import { NATIVE_DRIVER, useReducedMotion } from "../motion";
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

/** Warm glow and slowly turning gold rays, centered on the parent; decorative, still with reduce motion. */
export function CelebrationGlow() {
  const reducedMotion = useReducedMotion();
  const turn = useRef(new Animated.Value(0)).current;
  const glowId = useGradientId("glow");
  const rayId = useGradientId("ray");

  useEffect(() => {
    if (reducedMotion) {
      turn.setValue(0);
      return;
    }
    const spin = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: CELEBRATION_RAYS_TURN_MS,
        easing: Easing.linear,
        useNativeDriver: NATIVE_DRIVER,
      }),
    );
    spin.start();
    return () => spin.stop();
  }, [reducedMotion, turn]);

  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${FULL_TURN}deg`] });
  const glowCenter = CELEBRATION_GLOW_SIZE / 2;
  const rayCenter = CELEBRATION_RAYS_SIZE / 2;

  return (
    <View style={styles.anchor} {...hiddenFromAccessibility}>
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
      <Animated.View style={[styles.rays, { transform: [{ rotate }] }]}>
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
    </View>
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
