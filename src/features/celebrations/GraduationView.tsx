import { StyleSheet, View } from "react-native";
import type { QuestId } from "@/engine/types";
import type { GraduationSlot } from "@/engine/xp";
import {
  CelebrationBackdrop,
  CelebrationGlow,
  CelebrationMedal,
  CelebrationScreen,
  MEDAL_POP_DURATION_MS,
  MEDAL_SWING_DEGREES,
  PopIn,
} from "@/ui";
import { StatLedger } from "@/ui/components/StatLedger";
import { questScene, questSceneFocus } from "../illustrations/scenes";
import { useCelebrationText } from "./useCelebrationText";

export interface GraduationViewProps {
  questId: QuestId;
  xp: number;
  slot: GraduationSlot;
  leaving: boolean;
  onDone(): void;
}

function MedalHero() {
  return (
    <View style={styles.hero}>
      <CelebrationGlow />
      <PopIn durationMs={MEDAL_POP_DURATION_MS} fromDegrees={MEDAL_SWING_DEGREES}>
        <CelebrationMedal />
      </PopIn>
    </View>
  );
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
      hero={() => <MedalHero />}
      align="center"
      eyebrow={text.graduationEyebrow}
      eyebrowTone="gold"
      title={text.questName(questId)}
      titleVariant="title"
      body={text.graduationBody}
      action={{ label: text.continueLabel, onPress: onDone, variant: "gold", disabled: leaving }}
      entrance
    >
      <StatLedger
        align="center"
        stats={[
          { id: "bonus", label: text.bonusLabel, value: text.bonusValue(xp), tone: "gold" },
          {
            id: "slot",
            label: text.slotLabel,
            value: text.slotValue(slot),
            kind: "text",
            detail: text.slotDetail(slot),
          },
        ]}
      />
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", justifyContent: "center" },
});
