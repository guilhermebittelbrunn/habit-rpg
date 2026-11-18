import { useState } from "react";
import { type ImageSourcePropType, type LayoutChangeEvent, StyleSheet, View } from "react-native";
import { coverHeight, type SceneFocus } from "../sceneFrame";
import { colors, radius } from "../tokens";
import { hiddenFromAccessibility, SceneImage } from "./Scene";

export interface ChapterCoverProps {
  /** Without an image, or when it fails to load, a plain surface of the same size. */
  source: ImageSourcePropType | null;
  focus: SceneFocus;
  /** Width / height of the image file. */
  aspectRatio: number;
  /** The cover keeps its proportions up to this height; past it, it is cropped around the focus. */
  maxHeight: number;
}

/** A chapter's cover as wide as its parent, like a book illustration: no veil and no text over it; decorative. */
export function ChapterCover({ source, focus, aspectRatio, maxHeight }: ChapterCoverProps) {
  const [width, setWidth] = useState(0);
  const [failed, setFailed] = useState(false);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View
      style={[styles.cover, { height: coverHeight(width, aspectRatio, maxHeight) }]}
      onLayout={onLayout}
      {...hiddenFromAccessibility}
    >
      {source != null && !failed ? (
        <SceneImage
          source={source}
          focus={focus}
          aspectRatio={aspectRatio}
          onFailed={() => setFailed(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    alignSelf: "stretch",
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.surface,
    isolation: "isolate",
  },
});
