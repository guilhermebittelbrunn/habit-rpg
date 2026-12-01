import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import { STREAK_CONTRACTS } from "@/engine/types";
import type { StreakMilestoneCelebration } from "@/engine/xp";
import {
  AppText,
  CelebrationBackdrop,
  CelebrationGlow,
  CelebrationScreen,
  CheckIcon,
  CroppedImage,
  colors,
  FlameIcon,
  type HeroSpace,
  MEDAL_ICON_SIZE,
  MEDAL_POP_DURATION_MS,
  PILL_ICON_SIZE,
  Pill,
  PopIn,
  STREAK_MEDAL_SIZE,
  space,
  typography,
} from "@/ui";
import { StatLedger } from "@/ui/components/StatLedger";
import { CELEBRATION_SCENE_FOCUS, celebrationScene, streakMedal, WHOLE_IMAGE } from "../illustrations/scenes";
import { CompanionSpirit } from "./CompanionSpirit";
import { useCelebrationText } from "./useCelebrationText";

export interface StreakMilestoneViewProps {
  milestone: StreakMilestoneCelebration;
  leaving: boolean;
  onDone(): void;
}

/** The flame with the number below it, the hero the spirit sits beside when the medal art is missing. */
const FLAME_HERO_HEIGHT = MEDAL_ICON_SIZE + space[1] + typography.display.lineHeight;

function MilestoneHero({ contract }: { contract: number }) {
  return (
    <View style={styles.hero}>
      <CelebrationGlow />
      <PopIn durationMs={MEDAL_POP_DURATION_MS}>
        <View style={styles.heroContent}>
          <FlameIcon color={colors.gold} size={MEDAL_ICON_SIZE} />
          <AppText variant="display" tone="gold">
            {contract}
          </AppText>
        </View>
      </PopIn>
      <CompanionSpirit heroSize={FLAME_HERO_HEIGHT} placement="beside" />
    </View>
  );
}

/** Largest medal up to its token size that fits the free space with the number below it. */
function medalSizeFor({ width, height }: HeroSpace): number {
  const byHeight = height - typography.display.lineHeight - space[1] - space[4];
  const byWidth = width - space[4] * 2;
  return Math.max(0, Math.min(STREAK_MEDAL_SIZE, byHeight, byWidth));
}

function MedalHero({
  medal,
  contract,
  space: free,
}: {
  medal: ImageSourcePropType;
  contract: number;
  space: HeroSpace;
}) {
  const medalSize = medalSizeFor(free);
  // The medal art has no transparency: rays behind it would show its dark square.
  return (
    <View style={styles.hero}>
      <PopIn durationMs={MEDAL_POP_DURATION_MS}>
        <View style={styles.heroContent}>
          <View>
            <CroppedImage source={medal} crop={WHOLE_IMAGE} size={medalSize} />
            <CompanionSpirit heroSize={medalSize} />
          </View>
          <AppText variant="display" tone="gold">
            {contract}
          </AppText>
        </View>
      </PopIn>
    </View>
  );
}

export function StreakMilestoneView({ milestone, leaving, onDone }: StreakMilestoneViewProps) {
  const text = useCelebrationText();
  const medal = streakMedal(milestone.contract);

  return (
    <CelebrationScreen
      backdrop={
        medal !== null ? null : (
          <CelebrationBackdrop source={celebrationScene()} focus={CELEBRATION_SCENE_FOCUS} veil="day" />
        )
      }
      hero={(free) =>
        medal !== null ? (
          <MedalHero medal={medal} contract={milestone.contract} space={free} />
        ) : (
          <MilestoneHero contract={milestone.contract} />
        )
      }
      align="center"
      eyebrow={text.milestoneEyebrow}
      eyebrowTone="gold"
      title={text.milestoneTitle(milestone.contract)}
      titleVariant="title"
      body={text.milestoneBody}
      action={{ label: text.continueLabel, onPress: onDone, variant: "gold", disabled: leaving }}
      entrance
    >
      <StatLedger
        align="center"
        stats={[
          {
            id: "bonus",
            label: text.milestoneBonusLabel,
            value: text.milestoneBonusValue(milestone.xp),
            tone: "gold",
          },
        ]}
        footer={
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
        }
      />
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", justifyContent: "center" },
  heroContent: { alignItems: "center", gap: space[1] },
  pills: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space[2] },
});
