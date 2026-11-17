import { StyleSheet, View } from "react-native";
import type { ViceShadow } from "@/engine/types";
import {
  AppText,
  Card,
  SceneThumb,
  SectionLabel,
  SHADOW_ART_SIZE,
  SQUARE_ART_ASPECT_RATIO,
  space,
} from "@/ui";
import { VICE_ART_FOCUS, viceShadowArt } from "../illustrations/viceArt";
import { useShadowText } from "./useShadowText";

export interface ViceShadowCardProps {
  shadow: ViceShadow;
}

/** The shadow of a vice quest: its art at the current stage, the stage and what is left for the next one. */
export function ViceShadowCard({ shadow }: ViceShadowCardProps) {
  const text = useShadowText();
  const art = viceShadowArt(shadow.vice, shadow.stage);

  return (
    <Card>
      <SectionLabel>{text.name(shadow.vice)}</SectionLabel>
      <View style={styles.row}>
        <View style={{ opacity: art.opacity }}>
          <SceneThumb
            source={art.source}
            focus={VICE_ART_FOCUS}
            aspectRatio={SQUARE_ART_ASPECT_RATIO}
            size={SHADOW_ART_SIZE}
          />
        </View>
        <View style={styles.text}>
          <AppText variant="bodyStrong">{text.stage(shadow)}</AppText>
          <AppText variant="label" tone="accent">
            {text.progress(shadow)}
          </AppText>
          <AppText variant="small" tone="muted">
            {text.how(shadow.vice)}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space[3] },
  text: { flex: 1, minWidth: 0, gap: space[1] },
});
