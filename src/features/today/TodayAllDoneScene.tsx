import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { extraScene } from "@/features/illustrations/scenes";
import { hiddenFromAccessibility, SceneImage } from "@/ui/components/Scene";
import { colors, QUEST_SCENE_ASPECT_RATIO, radius } from "@/ui/tokens";

/** The whole all-done scene above the empty to-do list; nothing when the art is missing or fails to load. */
export function TodayAllDoneScene() {
  const [failed, setFailed] = useState(false);
  const scene = extraScene("all_done");
  if (scene.source === null || failed) return null;

  return (
    <View style={styles.frame} {...hiddenFromAccessibility}>
      <SceneImage source={scene.source} focus={scene.focus} onFailed={() => setFailed(true)} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    aspectRatio: QUEST_SCENE_ASPECT_RATIO,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.surface,
  },
});
