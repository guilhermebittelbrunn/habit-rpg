import { type ReactNode, useId, useState } from "react";
import {
  Image,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from "react-native-svg";
import {
  colors,
  QUEST_SCENE_ASPECT_RATIO,
  SCENE_FADE_HEIGHT,
  SCENE_SCRIM_OPACITY,
  SCENE_VIGNETTE_OPACITY,
  SCREEN_SCRIM_OPACITY,
  space,
} from "../tokens";

const hiddenFromAccessibility = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
  "aria-hidden": true,
} as const;

// On the web each Svg lands in the same DOM, so gradient ids must be unique per instance and valid inside url(#…).
function useGradientId(prefix: string): string {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

function Vignette({ color }: { color: string }) {
  const id = useGradientId("vignette");
  return (
    <Svg style={[StyleSheet.absoluteFill, styles.noTouch]} width="100%" height="100%">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="75%">
          <Stop offset="0.5" stopColor={color} stopOpacity={0} />
          <Stop offset="1" stopColor={color} stopOpacity={SCENE_VIGNETTE_OPACITY} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

function Fade({ color }: { color: string }) {
  const id = useGradientId("fade");
  return (
    <Svg style={styles.fade} width="100%" height={SCENE_FADE_HEIGHT}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0} />
          <Stop offset="1" stopColor={color} stopOpacity={SCENE_SCRIM_OPACITY} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export interface SceneBannerProps {
  source: ImageSourcePropType;
  /** Text laid over the bottom of the banner, on its own veil. */
  children: ReactNode;
  onFailed: () => void;
}

/** Edge-to-edge 2.5:1 strip at the top of a card; grows taller when the text needs more lines. */
export function SceneBanner({ source, children, onFailed }: SceneBannerProps) {
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  const minHeight: ViewStyle | undefined =
    width > 0 ? { minHeight: width / QUEST_SCENE_ASPECT_RATIO } : undefined;

  return (
    <View style={[styles.banner, minHeight]} onLayout={onLayout}>
      <View style={[StyleSheet.absoluteFill, styles.noTouch]} {...hiddenFromAccessibility}>
        <Image
          source={source}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, styles.image]}
          onError={onFailed}
          accessible={false}
        />
        <Vignette color={colors.surface} />
      </View>
      <View>
        <View style={styles.noTouch} {...hiddenFromAccessibility}>
          <Fade color={colors.surface} />
        </View>
        <View style={styles.titleVeil}>
          <View style={[StyleSheet.absoluteFill, styles.cardVeil]} {...hiddenFromAccessibility} />
          {children}
        </View>
      </View>
    </View>
  );
}

export interface SceneBackdropProps {
  source: ImageSourcePropType;
}

/** Full-screen illustration behind a screen, dimmed so any text on top stays readable while it scrolls. */
export function SceneBackdrop({ source }: SceneBackdropProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch]} {...hiddenFromAccessibility}>
      <Image
        source={source}
        resizeMode="cover"
        style={[StyleSheet.absoluteFill, styles.image]}
        onError={() => setFailed(true)}
        accessible={false}
      />
      <View style={[StyleSheet.absoluteFill, styles.screenVeil]} />
      <Vignette color={colors.background} />
    </View>
  );
}

const styles = StyleSheet.create({
  noTouch: { pointerEvents: "none", overflow: "hidden" },
  // Without an explicit size the web Image takes the file's pixel size and overflows the screen.
  image: { width: "100%", height: "100%" },
  banner: {
    marginHorizontal: -space[4],
    marginTop: -space[4],
    justifyContent: "flex-end",
  },
  fade: { pointerEvents: "none" },
  titleVeil: { paddingHorizontal: space[4], paddingBottom: space[2] },
  cardVeil: { backgroundColor: colors.surface, opacity: SCENE_SCRIM_OPACITY },
  screenVeil: { backgroundColor: colors.background, opacity: SCREEN_SCRIM_OPACITY },
});
