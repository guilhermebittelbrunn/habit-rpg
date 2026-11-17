import { type ReactNode, useState } from "react";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import type { SceneFocus } from "../sceneFrame";
import { colors, radius, SCENE_BANNER_DIM_OPACITY, space } from "../tokens";
import { SceneCardVeil, SceneImage } from "./Scene";

export interface SceneBannerProps {
  /** Without an image, or when it fails to load, the banner is plain surface. */
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
  /** Width / height of the image file; quest scenes by default. */
  aspectRatio?: number;
  height: number;
  /** "dim" darkens the scene, for what is still ahead. */
  tone?: "normal" | "dim";
  /** Drawn over the scene, at the bottom. */
  children?: ReactNode;
  /** Drawn over the scene, at the top right. */
  badge?: ReactNode;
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
}: SceneBannerProps) {
  const [failed, setFailed] = useState(false);

  return (
    <View style={[styles.banner, { height }]}>
      {source != null && !failed ? (
        <>
          <SceneImage
            source={source}
            focus={focus}
            aspectRatio={aspectRatio}
            onFailed={() => setFailed(true)}
          />
          <SceneCardVeil />
        </>
      ) : null}
      {tone === "dim" ? <View style={[StyleSheet.absoluteFill, styles.dim]} /> : null}
      {badge ? <View style={styles.badge}>{badge}</View> : null}
      {children ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    overflow: "hidden",
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    isolation: "isolate",
  },
  dim: {
    pointerEvents: "none",
    backgroundColor: colors.background,
    opacity: SCENE_BANNER_DIM_OPACITY,
  },
  badge: { position: "absolute", top: space[3], right: space[3] },
  content: { position: "absolute", left: 0, right: 0, bottom: 0, padding: space[3], gap: space[1] },
});
