import { StyleSheet, View } from "react-native";
import { REVIEW_BAND_HEIGHT, SceneHero } from "@/ui";
import { questScene, questSceneFocus } from "../illustrations/scenes";
import { REVIEW_SCENE_QUEST } from "./reviewScene";

/** Scene band behind the top of the weekly review; it stays put while the review scrolls over it. */
export function ReviewBand() {
  return (
    <View style={styles.band}>
      <SceneHero source={questScene(REVIEW_SCENE_QUEST)} focus={questSceneFocus(REVIEW_SCENE_QUEST)} />
    </View>
  );
}

const styles = StyleSheet.create({
  band: { position: "absolute", top: 0, left: 0, right: 0, height: REVIEW_BAND_HEIGHT },
});
