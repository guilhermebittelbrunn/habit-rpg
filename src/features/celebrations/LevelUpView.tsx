import { StyleSheet, View } from "react-native";
import type { LevelUpCelebration } from "@/engine/xp";
import {
  BADGE_POP_DELAY_MS,
  BADGE_POP_DURATION_MS,
  CELEBRATION_FACE_HALO,
  CELEBRATION_FACE_RING,
  CELEBRATION_FACE_SIZE,
  CelebrationGlow,
  CelebrationPortrait,
  CelebrationScreen,
  FACE_POP_DURATION_MS,
  type HeroSpace,
  LEVEL_BADGE_OVERLAP,
  LEVEL_BADGE_SIZE,
  LevelBadge,
  LevelBar,
  PopIn,
  portraitSpan,
  space,
} from "@/ui";
import { characterPortrait, hasTierPortrait } from "../illustrations/scenes";
import { AttributeRow } from "./AttributeRow";
import { CompanionSpirit } from "./CompanionSpirit";
import { useCelebrationText } from "./useCelebrationText";

export interface LevelUpViewProps {
  celebration: LevelUpCelebration;
  leaving: boolean;
  onDone(): void;
}

const FACE_FRAME = (CELEBRATION_FACE_RING + CELEBRATION_FACE_HALO) * 2;
const BADGE_BELOW_FACE = LEVEL_BADGE_SIZE * (1 - LEVEL_BADGE_OVERLAP);

/** Largest face up to the artboard's size that fits the free space with its badge and a margin. */
function faceSizeFor({ width, height }: HeroSpace): number {
  const byHeight = height - FACE_FRAME - BADGE_BELOW_FACE - space[4];
  const byWidth = width - FACE_FRAME - space[4] * 2;
  return Math.max(0, Math.min(CELEBRATION_FACE_SIZE, byHeight, byWidth));
}

function LevelHero({ celebration, space: free }: { celebration: LevelUpCelebration; space: HeroSpace }) {
  const portrait = characterPortrait(celebration.tier);
  const faceSize = faceSizeFor(free);
  const span = portraitSpan(faceSize);
  const badgeTop = span - CELEBRATION_FACE_HALO - LEVEL_BADGE_SIZE * LEVEL_BADGE_OVERLAP;

  return (
    <View style={{ width: span, height: badgeTop + LEVEL_BADGE_SIZE }}>
      <View style={{ width: span, height: span }}>
        <CelebrationGlow />
        <PopIn durationMs={FACE_POP_DURATION_MS}>
          <CelebrationPortrait source={portrait.source} crop={portrait.crop} size={faceSize} />
        </PopIn>
        <CompanionSpirit heroSize={faceSize} bottomInset={span - badgeTop} />
      </View>
      <View style={[styles.badge, { top: badgeTop, left: (span - LEVEL_BADGE_SIZE) / 2 }]}>
        <PopIn durationMs={BADGE_POP_DURATION_MS} delayMs={BADGE_POP_DELAY_MS}>
          <LevelBadge level={celebration.level} size="large" />
        </PopIn>
      </View>
    </View>
  );
}

export function LevelUpView({ celebration, leaving, onDone }: LevelUpViewProps) {
  const text = useCelebrationText();
  const standing = { totalXp: celebration.totalXp, progress: celebration.progress };
  const { levelXp, nextLevelXp } = celebration.progress;

  return (
    <CelebrationScreen
      backdrop={null}
      hero={(free) => <LevelHero celebration={celebration} space={free} />}
      align="center"
      eyebrow={text.levelEyebrow}
      eyebrowTone="gold"
      title={text.levelTitle(celebration.level)}
      body={text.levelBody(celebration, hasTierPortrait(celebration.tier))}
      action={{ label: text.continueLabel, onPress: onDone, variant: "gold", disabled: leaving }}
      entrance
    >
      <AttributeRow attributes={celebration.attributes} />
      <LevelBar
        leftLabel={text.xpTotal(celebration.totalXp)}
        rightLabel={text.nextLevel(standing)}
        value={nextLevelXp > 0 ? levelXp / nextLevelXp : 0}
        accessibilityLabel={text.levelA11y(standing)}
      />
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  badge: { position: "absolute" },
});
