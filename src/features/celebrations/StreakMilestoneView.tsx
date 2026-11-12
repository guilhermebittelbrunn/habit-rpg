import { StyleSheet, View } from "react-native";
import { STREAK_CONTRACTS } from "@/engine/types";
import type { StreakMilestoneCelebration } from "@/engine/xp";
import {
  AppText,
  CelebrationBackdrop,
  CelebrationGlow,
  CelebrationScreen,
  CheckIcon,
  colors,
  FlameIcon,
  MEDAL_ICON_SIZE,
  MEDAL_POP_DURATION_MS,
  MEDAL_POP_FROM_SCALE,
  PILL_ICON_SIZE,
  Pill,
  PopIn,
  StatTile,
  space,
} from "@/ui";
import { CELEBRATION_SCENE_FOCUS, celebrationScene } from "../illustrations/scenes";
import { useCelebrationText } from "./useCelebrationText";

export interface StreakMilestoneViewProps {
  milestone: StreakMilestoneCelebration;
  leaving: boolean;
  onDone(): void;
}

function MilestoneHero({ contract }: { contract: number }) {
  return (
    <View style={styles.hero}>
      <CelebrationGlow />
      <PopIn durationMs={MEDAL_POP_DURATION_MS} fromScale={MEDAL_POP_FROM_SCALE}>
        <View style={styles.heroContent}>
          <FlameIcon color={colors.gold} size={MEDAL_ICON_SIZE} />
          <AppText variant="display" style={styles.number}>
            {contract}
          </AppText>
        </View>
      </PopIn>
    </View>
  );
}

export function StreakMilestoneView({ milestone, leaving, onDone }: StreakMilestoneViewProps) {
  const text = useCelebrationText();

  return (
    <CelebrationScreen
      backdrop={
        <CelebrationBackdrop source={celebrationScene()} focus={CELEBRATION_SCENE_FOCUS} veil="day" />
      }
      hero={() => <MilestoneHero contract={milestone.contract} />}
      align="center"
      eyebrow={text.milestoneEyebrow}
      eyebrowTone="gold"
      title={text.milestoneTitle(milestone.contract)}
      body={text.milestoneBody}
      action={{ label: text.continueLabel, onPress: onDone, variant: "gold", disabled: leaving }}
    >
      <View style={styles.pills}>
        {STREAK_CONTRACTS.map((days) => {
          const reached = milestone.reached.includes(days);
          return (
            <Pill
              key={days}
              label={text.milestonePill(days)}
              accessibilityLabel={text.milestonePillA11y(days, reached)}
              tone={reached ? "accent" : "default"}
              icon={reached ? <CheckIcon color={colors.accent} size={PILL_ICON_SIZE} /> : undefined}
            />
          );
        })}
      </View>
      <View style={styles.tiles}>
        <StatTile
          label={text.milestoneBonusLabel}
          value={text.milestoneBonusValue(milestone.xp)}
          tone="gold"
        />
      </View>
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", justifyContent: "center" },
  heroContent: { alignItems: "center", gap: space[1] },
  number: { color: colors.gold },
  pills: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space[2] },
  tiles: { flexDirection: "row", gap: space[2] },
});
