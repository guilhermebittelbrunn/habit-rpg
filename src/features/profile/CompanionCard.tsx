import { StyleSheet, View } from "react-native";
import type { CompanionStage } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { PROFILE_COMPANION_SIZE, space } from "@/ui/tokens";
import { companionPortrait } from "../illustrations/companionArt";
import { WHOLE_IMAGE } from "../illustrations/scenes";
import { useProfileText } from "./useProfileText";

export interface CompanionCardProps {
  stage: CompanionStage;
}

/** The fox companion at the current phase's stage, read as one sentence; nothing without the stage's art. */
export function CompanionCard({ stage }: CompanionCardProps) {
  const text = useProfileText();
  const portrait = companionPortrait(stage);
  if (portrait === null) return null;

  return (
    <Card>
      <View style={styles.row} accessible accessibilityLabel={text.companionA11y(stage)}>
        <CroppedImage source={portrait} crop={WHOLE_IMAGE} size={PROFILE_COMPANION_SIZE} round />
        <View style={styles.text}>
          <AppText variant="label" tone="muted" style={styles.label}>
            {text.companionLabel}
          </AppText>
          <AppText variant="heading">{text.companionName}</AppText>
          <AppText variant="small" tone="muted">
            {text.companionStage(stage)}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space[3] },
  text: { flexShrink: 1, gap: space[1] },
  label: { textTransform: "uppercase" },
});
