import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect } from "react-native-svg";
import { FlameIcon } from "../icons/QuestIcons";
import {
  APP_MARK_ICON_SIZE,
  APP_MARK_RADIUS,
  APP_MARK_SHADE_OPACITY,
  APP_MARK_SIZE,
  colors,
} from "../tokens";
import { hiddenFromAccessibility, useGradientId, type VeilStops, veilStops } from "./Scene";

const APP_MARK_SHADE: VeilStops = [
  [0, 0],
  [1, APP_MARK_SHADE_OPACITY],
];

/** The app icon drawn in the app: accent square darkening toward the bottom, with the streak flame. */
export function AppMark() {
  const shadeId = useGradientId("appMarkShade");
  return (
    <View style={styles.mark} {...hiddenFromAccessibility}>
      <Svg style={StyleSheet.absoluteFill} width={APP_MARK_SIZE} height={APP_MARK_SIZE}>
        <Defs>
          <LinearGradient id={shadeId} x1="0.33" y1="0.03" x2="0.67" y2="0.97">
            {veilStops(APP_MARK_SHADE, colors.background)}
          </LinearGradient>
        </Defs>
        <Rect width={APP_MARK_SIZE} height={APP_MARK_SIZE} rx={APP_MARK_RADIUS} fill={colors.accent} />
        <Rect width={APP_MARK_SIZE} height={APP_MARK_SIZE} rx={APP_MARK_RADIUS} fill={`url(#${shadeId})`} />
      </Svg>
      {/* On the web a bare svg paints under the absolutely positioned one; the View puts the flame on top. */}
      <View>
        <FlameIcon color={colors.background} size={APP_MARK_ICON_SIZE} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    width: APP_MARK_SIZE,
    height: APP_MARK_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
});
