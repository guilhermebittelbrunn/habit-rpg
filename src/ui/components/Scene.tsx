import { useId, useState } from "react";
import { Image, type ImageSourcePropType, type LayoutChangeEvent, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from "react-native-svg";
import { coverFrame, type SceneBox, type SceneFocus } from "../sceneFrame";
import {
  CELEBRATION_SCENE_VEIL,
  colors,
  DONE_SCENE_DESATURATION,
  DONE_SCENE_DIM_OPACITY,
  GRADUATION_SCENE_VEIL,
  QUEST_CARD_BASE_VEIL,
  QUEST_CARD_SIDE_VEIL,
  QUEST_HERO_BASE_VEIL,
  QUEST_HERO_TOP_VEIL,
  QUEST_SCENE_ASPECT_RATIO,
  radius,
  SCENE_VIGNETTE_OPACITY,
  SCREEN_SCRIM_OPACITY,
} from "../tokens";

export const hiddenFromAccessibility = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
  "aria-hidden": true,
} as const;

// On the web each Svg lands in the same DOM, so gradient ids must be unique per instance and valid inside url(#…).
export function useGradientId(prefix: string): string {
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

export interface SceneImageProps {
  source: ImageSourcePropType;
  focus: SceneFocus;
  onFailed: () => void;
  /** Width / height of the image file; quest scenes by default. */
  aspectRatio?: number;
}

/** Quest scene filling its parent, cropped around the focus point; decorative, hidden from assistive tech. */
export function SceneImage({
  source,
  focus,
  onFailed,
  aspectRatio = QUEST_SCENE_ASPECT_RATIO,
}: SceneImageProps) {
  const [box, setBox] = useState<SceneBox>({ width: 0, height: 0 });
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setBox({ width, height });
  };
  const frame = coverFrame(box, aspectRatio, focus);

  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch]} onLayout={onLayout} {...hiddenFromAccessibility}>
      {frame ? (
        <Image
          source={source}
          resizeMode="cover"
          style={[styles.framed, frame]}
          onError={onFailed}
          accessible={false}
        />
      ) : null}
    </View>
  );
}

/** Grey blend and dark layer over a done or skipped quest's scene. */
export function SceneFade() {
  return (
    <>
      <View style={[StyleSheet.absoluteFill, styles.noTouch, styles.desaturate]} />
      <View style={[StyleSheet.absoluteFill, styles.noTouch, styles.dim]} />
    </>
  );
}

export interface SceneThumbProps {
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
  size: number;
  faded?: boolean;
  /** Width / height of the image file; quest scenes by default. */
  aspectRatio?: number;
}

/** Square crop of a quest scene; plain surface without an image or when it fails to load. */
export function SceneThumb({ source, focus, size, faded = false, aspectRatio }: SceneThumbProps) {
  const [failed, setFailed] = useState(false);

  return (
    <View style={[styles.thumb, { width: size, height: size }]} {...hiddenFromAccessibility}>
      {source != null && !failed ? (
        <>
          <SceneImage
            source={source}
            focus={focus}
            aspectRatio={aspectRatio}
            onFailed={() => setFailed(true)}
          />
          {faded ? <SceneFade /> : null}
        </>
      ) : null}
    </View>
  );
}

export type VeilStops = readonly (readonly [number, number])[];

// react-native-svg reads each Stop's props straight from the gradient's children, so stops cannot sit inside a component.
export function veilStops(stops: VeilStops, color: string) {
  return stops.map(([offset, opacity]) => (
    <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
  ));
}

/** Dark veil of the quest card: from the left edge and from the bottom edge. */
export function SceneCardVeil() {
  const sideId = useGradientId("sideVeil");
  const baseId = useGradientId("baseVeil");
  return (
    <Svg style={[StyleSheet.absoluteFill, styles.noTouch]} width="100%" height="100%">
      <Defs>
        <LinearGradient id={sideId} x1="0" y1="0" x2="1" y2="0">
          {veilStops(QUEST_CARD_SIDE_VEIL, colors.background)}
        </LinearGradient>
        <LinearGradient id={baseId} x1="0" y1="1" x2="0" y2="0">
          {veilStops(QUEST_CARD_BASE_VEIL, colors.background)}
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${sideId})`} />
      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${baseId})`} />
    </Svg>
  );
}

export interface SceneHeroProps {
  /** Without an image, or when it fails to load, the hero is plain surface under the same veil. */
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
}

/** Quest scene at the top of a screen, darkened toward the content below and toward the status bar above. */
export function SceneHero({ source, focus }: SceneHeroProps) {
  const [failed, setFailed] = useState(false);
  const baseId = useGradientId("heroBase");
  const topId = useGradientId("heroTop");

  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch, styles.hero]} {...hiddenFromAccessibility}>
      {source != null && !failed ? (
        <SceneImage source={source} focus={focus} onFailed={() => setFailed(true)} />
      ) : null}
      <Svg style={[StyleSheet.absoluteFill, styles.noTouch]} width="100%" height="100%">
        <Defs>
          <LinearGradient id={baseId} x1="0" y1="1" x2="0" y2="0">
            {veilStops(QUEST_HERO_BASE_VEIL, colors.background)}
          </LinearGradient>
          <LinearGradient id={topId} x1="0" y1="0" x2="0" y2="1">
            {veilStops(QUEST_HERO_TOP_VEIL, colors.background)}
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${baseId})`} />
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${topId})`} />
      </Svg>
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
        // On the web a freshly mounted Image paints nothing until its load effect runs; the same image as the
        // placeholder shows it from the first frame.
        defaultSource={Array.isArray(source) ? undefined : source}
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

const CELEBRATION_VEILS = { day: CELEBRATION_SCENE_VEIL, graduation: GRADUATION_SCENE_VEIL } as const;

export interface CelebrationBackdropProps {
  /** Without an image, or when it fails to load, only the veil over the dark background. */
  source: ImageSourcePropType | null;
  focus: SceneFocus;
  veil: keyof typeof CELEBRATION_VEILS;
  /** Width / height of the image file; quest scenes by default. */
  aspectRatio?: number;
}

/** Scene behind a whole celebration screen, solid dark under the text and lighter toward the top. */
export function CelebrationBackdrop({ source, focus, veil, aspectRatio }: CelebrationBackdropProps) {
  const [failed, setFailed] = useState(false);
  const veilId = useGradientId("celebrationVeil");

  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch]} {...hiddenFromAccessibility}>
      {source != null && !failed ? (
        <SceneImage
          source={source}
          focus={focus}
          aspectRatio={aspectRatio}
          onFailed={() => setFailed(true)}
        />
      ) : null}
      <Svg style={[StyleSheet.absoluteFill, styles.noTouch]} width="100%" height="100%">
        <Defs>
          <LinearGradient id={veilId} x1="0" y1="1" x2="0" y2="0">
            {veilStops(CELEBRATION_VEILS[veil], colors.background)}
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${veilId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  noTouch: { pointerEvents: "none", overflow: "hidden" },
  // Without an explicit size the web Image takes the file's pixel size and overflows the screen.
  image: { width: "100%", height: "100%" },
  framed: { position: "absolute" },
  hero: { backgroundColor: colors.surface },
  screenVeil: { backgroundColor: colors.background, opacity: SCREEN_SCRIM_OPACITY },
  // The saturation blend takes the grey's saturation and keeps the scene's hue and light.
  desaturate: {
    backgroundColor: colors.textMuted,
    mixBlendMode: "saturation",
    opacity: DONE_SCENE_DESATURATION,
  },
  dim: { backgroundColor: colors.background, opacity: DONE_SCENE_DIM_OPACITY },
  thumb: {
    flexShrink: 0,
    borderRadius: radius.sm,
    overflow: "hidden",
    backgroundColor: colors.surface,
    isolation: "isolate",
  },
});
