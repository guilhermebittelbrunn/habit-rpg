import { type ReactNode, useState } from "react";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect } from "react-native-svg";
import type { SceneFocus } from "../sceneFrame";
import {
  colors,
  QUEST_HERO_BASE_VEIL,
  QUEST_HERO_TOP_VEIL,
  radius,
  SCENE_BANNER_DIM_OPACITY,
  SCREEN_GUTTER,
  space,
} from "../tokens";
import {
  hiddenFromAccessibility,
  SceneCardVeil,
  SceneFade,
  SceneImage,
  useGradientId,
  veilStops,
} from "./Scene";

export interface SceneBannerProps {
  /** Without an image, or when it fails to load, the banner is plain surface. */
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
  /** Width / height of the image file; quest scenes by default. */
  aspectRatio?: number;
  height: number;
  /** "dim" darkens the scene, for what is still ahead; "faded" greys it, for what is behind. */
  tone?: "normal" | "dim" | "faded";
  /** Drawn over the scene, at the bottom. */
  children?: ReactNode;
  /** Drawn over the scene, at the top right. */
  badge?: ReactNode;
  /** false squares the corners, for a banner at the top of a block that already rounds them. Default true. */
  rounded?: boolean;
}

/** Scene band of fixed height cropped around the focus point, with the card veil and content over it. */
export function SceneBanner({
  source,
  focus,
  aspectRatio,
  height,
  tone = "normal",
  children,
  badge,
  rounded = true,
}: SceneBannerProps) {
  const [failed, setFailed] = useState(false);

  return (
    <View style={[styles.banner, rounded && styles.rounded, { height }]}>
      {source != null && !failed ? (
        <>
          <SceneImage
            source={source}
            focus={focus}
            aspectRatio={aspectRatio}
            onFailed={() => setFailed(true)}
          />
          {tone === "faded" ? <SceneFade /> : null}
          <SceneCardVeil />
        </>
      ) : null}
      {tone === "dim" ? <View style={[StyleSheet.absoluteFill, styles.dim]} /> : null}
      {badge ? <View style={styles.badge}>{badge}</View> : null}
      {children ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
}

export interface ArtHeaderProps {
  /** Without an image, or when it fails to load, only the veil over the background stays. */
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
  /** Width / height of the image file; quest scenes by default. */
  aspectRatio?: number;
  height: number;
  /** Drawn instead of a scene, filling the header: a portrait, for one. */
  art?: ReactNode;
  /** Pinned to the top edge, over the top veil. */
  top?: ReactNode;
  /** Pinned to the bottom edge, where the art has faded into the background. */
  children?: ReactNode;
}

/**
 * Art across the top of a screen, edge to edge, fading into the background at the bottom so the content below
 * continues it. Text sits on the faded bottom, where cream keeps 4.5:1 over any art.
 */
export function ArtHeader({ source, focus, aspectRatio, height, art, top, children }: ArtHeaderProps) {
  const [failed, setFailed] = useState(false);
  const baseId = useGradientId("artHeaderBase");
  const topId = useGradientId("artHeaderTop");

  return (
    <View style={[styles.header, { height }]}>
      <View style={[StyleSheet.absoluteFill, styles.noTouch]} {...hiddenFromAccessibility}>
        {art ??
          (source != null && !failed ? (
            <SceneImage
              source={source}
              focus={focus}
              aspectRatio={aspectRatio}
              onFailed={() => setFailed(true)}
            />
          ) : null)}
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
      {top ? <View style={styles.top}>{top}</View> : null}
      {children ? <View style={styles.bottom}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { overflow: "hidden", backgroundColor: colors.surface, isolation: "isolate" },
  rounded: { borderRadius: radius.lg },
  dim: {
    pointerEvents: "none",
    backgroundColor: colors.background,
    opacity: SCENE_BANNER_DIM_OPACITY,
  },
  badge: { position: "absolute", top: space[3], right: space[3] },
  content: { position: "absolute", left: 0, right: 0, bottom: 0, padding: space[4], gap: space[1] },
  header: { overflow: "hidden", isolation: "isolate", backgroundColor: colors.background },
  noTouch: { pointerEvents: "none", overflow: "hidden" },
  top: { position: "absolute", left: 0, right: 0, top: 0, padding: SCREEN_GUTTER },
  bottom: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: SCREEN_GUTTER,
    gap: space[2],
  },
});
