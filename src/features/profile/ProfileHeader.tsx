import { StyleSheet, View } from "react-native";
import type { ResetType } from "@/engine/types";
import type { LevelTier, ProgramSummary } from "@/engine/xp";
import { ClassPortrait } from "@/features/illustrations/ClassPortrait";
import { characterAvatar } from "@/features/illustrations/scenes";
import { AppText } from "@/ui/components/AppText";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { LevelBar } from "@/ui/components/LevelBar";
import { CLASS_BADGE_SIZE, colors, PROFILE_AVATAR_RING, PROFILE_AVATAR_SIZE, space } from "@/ui/tokens";
import { useProfileText } from "./useProfileText";

export interface ProfileHeaderProps {
  summary: ProgramSummary;
  /** XP of every program. */
  totalXp: number;
  tier: LevelTier;
  resetType: ResetType;
}

export function ProfileHeader({ summary, totalXp, tier, resetType }: ProfileHeaderProps) {
  const text = useProfileText();
  const { level } = summary;
  const avatar = characterAvatar(tier);

  return (
    <View style={styles.header}>
      <View style={styles.ring}>
        <CroppedImage source={avatar.source} crop={avatar.crop} size={PROFILE_AVATAR_SIZE} round />
      </View>
      <View style={styles.column}>
        <View style={styles.badge} accessible>
          <ClassPortrait type={resetType} size={CLASS_BADGE_SIZE} />
          <AppText variant="label" tone="muted" style={styles.badgeText}>
            {text.resetType(resetType)}
          </AppText>
        </View>
        <View style={styles.level} accessible accessibilityLabel={text.levelA11y(level, totalXp)}>
          <AppText variant="title">{text.levelTitle(level)}</AppText>
          <LevelBar
            leftLabel={text.levelXp(totalXp)}
            rightLabel={text.levelNext(level, totalXp)}
            value={level.nextLevelXp > 0 ? level.levelXp / level.nextLevelXp : 0}
            accessibilityLabel={text.levelA11y(level, totalXp)}
          />
        </View>
      </View>
    </View>
  );
}

const RING_SIDE = PROFILE_AVATAR_SIZE + 2 * PROFILE_AVATAR_RING;

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: space[4] },
  ring: {
    width: RING_SIDE,
    height: RING_SIDE,
    borderRadius: RING_SIDE / 2,
    borderWidth: PROFILE_AVATAR_RING,
    borderColor: colors.accent,
    flexShrink: 0,
  },
  column: { flex: 1, minWidth: 0, gap: space[2] },
  badge: { flexDirection: "row", alignItems: "center", gap: space[2] },
  badgeText: { textTransform: "uppercase", flexShrink: 1 },
  level: { gap: space[2] },
});
