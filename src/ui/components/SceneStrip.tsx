import { type ReactNode, useState } from "react";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import type { SceneFocus } from "../sceneFrame";
import { colors, SCENE_STRIP_HEIGHT, space } from "../tokens";
import { SceneCardVeil, SceneImage } from "./Scene";

export interface SceneStripProps {
  /** Without an image, or when it fails to load, the strip is plain surface. */
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
  children?: ReactNode;
}

/** Scene band across the top of a card, darkened at the left so the text over it stays readable. */
export function SceneStrip({ source, focus, children }: SceneStripProps) {
  const [failed, setFailed] = useState(false);

  return (
    <View style={styles.strip}>
      {source != null && !failed ? (
        <>
          <SceneImage source={source} focus={focus} onFailed={() => setFailed(true)} />
          <SceneCardVeil />
        </>
      ) : null}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  // A long quest name wraps to a second line; the strip grows instead of clipping the line under it.
  strip: {
    minHeight: SCENE_STRIP_HEIGHT,
    overflow: "hidden",
    backgroundColor: colors.surface,
    isolation: "isolate",
  },
  content: { paddingHorizontal: space[3] + 2, paddingVertical: space[3], gap: space[1] },
});
