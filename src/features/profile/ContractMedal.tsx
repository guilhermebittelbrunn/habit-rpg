import { StyleSheet, View } from "react-native";
import type { StreakContract } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { FlameIcon } from "@/ui/icons/QuestIcons";
import { colors, PROFILE_MEDAL_SIZE, space } from "@/ui/tokens";
import { streakMedal, WHOLE_IMAGE } from "../illustrations/scenes";
import { useProfileText } from "./useProfileText";

export interface ContractMedalProps {
  contract: StreakContract;
}

/** The medal of the kept contract with its streak, read as one sentence. */
export function ContractMedal({ contract }: ContractMedalProps) {
  const text = useProfileText();
  const medal = streakMedal(contract);

  return (
    <Card tone="gold">
      <View style={styles.row} accessible accessibilityLabel={text.contractA11y(contract)}>
        {medal !== null ? (
          <CroppedImage source={medal} crop={WHOLE_IMAGE} size={PROFILE_MEDAL_SIZE} round />
        ) : (
          <View style={styles.flame} {...hiddenFromAccessibility}>
            <FlameIcon color={colors.gold} size={PROFILE_MEDAL_SIZE / 2} />
          </View>
        )}
        <View style={styles.text}>
          <AppText variant="label" tone="muted" style={styles.label}>
            {text.contractLabel}
          </AppText>
          <AppText variant="heading" tone="gold">
            {text.contractValue(contract)}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space[3] },
  flame: {
    width: PROFILE_MEDAL_SIZE,
    height: PROFILE_MEDAL_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { flexShrink: 1, gap: space[1] },
  label: { textTransform: "uppercase" },
});
