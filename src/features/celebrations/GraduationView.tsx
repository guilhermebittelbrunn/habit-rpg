import { StyleSheet, View } from "react-native";
import type { QuestId } from "@/engine/types";
import type { GraduationSlot } from "@/engine/xp";
import {
  AppText,
  CelebrationBackdrop,
  CelebrationMedal,
  CelebrationScreen,
  MEDAL_POP_DURATION_MS,
  MEDAL_POP_FROM_DEGREES,
  MEDAL_POP_FROM_SCALE,
  PopIn,
  StatTile,
  space,
} from "@/ui";
import { questScene, questSceneFocus } from "../illustrations/scenes";
import { useCelebrationText } from "./useCelebrationText";

export interface GraduationViewProps {
  questId: QuestId;
  xp: number;
  slot: GraduationSlot;
  leaving: boolean;
  onDone(): void;
}

export function GraduationView({ questId, xp, slot, leaving, onDone }: GraduationViewProps) {
  const text = useCelebrationText();

  return (
    <CelebrationScreen
      backdrop={
        <CelebrationBackdrop
          source={questScene(questId)}
          focus={questSceneFocus(questId)}
          veil="graduation"
        />
      }
      hero={() => (
        <PopIn
          durationMs={MEDAL_POP_DURATION_MS}
          fromScale={MEDAL_POP_FROM_SCALE}
          fromDegrees={MEDAL_POP_FROM_DEGREES}
        >
          <CelebrationMedal />
        </PopIn>
      )}
      align="center"
      eyebrow={text.graduationEyebrow}
      eyebrowTone="gold"
      title={text.questName(questId)}
      body={text.graduationBody}
      action={{ label: text.continueLabel, onPress: onDone, variant: "gold", disabled: leaving }}
    >
      <View style={styles.tiles}>
        <StatTile label={text.bonusLabel} value={text.bonusValue(xp)} tone="gold" />
        <StatTile label={text.slotLabel} value={text.slotValue(slot)}>
          <AppText variant="small" tone="muted">
            {text.slotDetail(slot)}
          </AppText>
        </StatTile>
      </View>
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: "row", gap: space[2] },
});
