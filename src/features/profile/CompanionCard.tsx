import { StyleSheet, View } from "react-native";
import type { CompanionStage } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { colors, PROFILE_COMPANION_LINE_SIZE, space } from "@/ui/tokens";
import { companionPortrait } from "../illustrations/companionArt";
import { WHOLE_IMAGE } from "../illustrations/scenes";
import { useProfileText } from "./useProfileText";

export interface CompanionCardProps {
  stage: CompanionStage;
}

/**
 * The fox companion at the current phase's stage, as one line of the character sheet; read as one sentence.
 * Nothing without the stage's art.
 */
export function CompanionCard({ stage }: CompanionCardProps) {
  const text = useProfileText();
  const portrait = companionPortrait(stage);
  if (portrait === null) return null;

  return (
    <View style={styles.row} accessible accessibilityLabel={text.companionA11y(stage)}>
      <View style={styles.ring}>
        <CroppedImage source={portrait} crop={WHOLE_IMAGE} size={PROFILE_COMPANION_LINE_SIZE} round />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong">{text.companionName}</AppText>
        <AppText variant="small" tone="muted">
          {text.companionStage(stage)}
        </AppText>
      </View>
      <AppText variant="label" tone="muted" style={styles.label}>
        {text.companionLabel}
      </AppText>
    </View>
  );
}

const RING = 1;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingVertical: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  ring: {
    borderRadius: PROFILE_COMPANION_LINE_SIZE / 2 + RING,
    borderWidth: RING,
    borderColor: colors.borderStrong,
  },
  text: { flex: 1, minWidth: 0 },
  label: { textTransform: "uppercase" },
});
