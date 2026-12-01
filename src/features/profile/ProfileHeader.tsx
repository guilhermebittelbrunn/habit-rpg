import { useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import type { ResetType } from "@/engine/types";
import type { LevelTier, ProgramSummary } from "@/engine/xp";
import { ClassPortrait } from "@/features/illustrations/ClassPortrait";
import { characterAvatar } from "@/features/illustrations/scenes";
import { AppText } from "@/ui/components/AppText";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { LevelBar } from "@/ui/components/LevelBar";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { ArtHeader } from "@/ui/components/SceneBanner";
import { CLASS_BADGE_SIZE, PROFILE_HERO_HEIGHT, SCREEN_GUTTER, space } from "@/ui/tokens";
import { useProfileText } from "./useProfileText";

const PORTRAIT_FOCUS = { x: 0.5, y: 0 } as const;

export interface ProfileHeaderProps {
  summary: ProgramSummary;
  /** XP of every program. */
  totalXp: number;
  tier: LevelTier;
  resetType: ResetType;
  /** The screen's heading, drawn over the top of the portrait. */
  heading: string;
}

/**
 * The character sheet: the portrait across the top, edge to edge, with the class and the level on its faded
 * bottom, and the XP bar right under it.
 */
export function ProfileHeader({ summary, totalXp, tier, resetType, heading }: ProfileHeaderProps) {
  const text = useProfileText();
  const { level } = summary;
  const avatar = characterAvatar(tier);
  const [width, setWidth] = useState(0);

  const onLayout = (event: LayoutChangeEvent) => setWidth(Math.round(event.nativeEvent.layout.width));

  return (
    <View style={styles.sheet}>
      <View style={styles.bleed} onLayout={onLayout}>
        <ArtHeader
          focus={PORTRAIT_FOCUS}
          height={PROFILE_HERO_HEIGHT}
          art={
            width > 0 ? (
              <View style={styles.portrait}>
                <CroppedImage source={avatar.source} crop={avatar.crop} size={width} />
              </View>
            ) : null
          }
          top={
            <AppText variant="label" accessibilityRole="header" style={styles.upper}>
              {heading}
            </AppText>
          }
        >
          <View style={styles.badge} accessible>
            <ClassPortrait type={resetType} size={CLASS_BADGE_SIZE} />
            <AppText variant="label" tone="muted" style={styles.badgeText}>
              {text.resetType(resetType)}
            </AppText>
          </View>
          <AppText variant="display" numberOfLines={1} adjustsFontSizeToFit {...hiddenFromAccessibility}>
            {text.levelTitle(level)}
          </AppText>
        </ArtHeader>
      </View>
      <LevelBar
        leftLabel={text.levelXp(totalXp)}
        leftTone="gold"
        rightLabel={text.levelNext(level, totalXp)}
        value={level.nextLevelXp > 0 ? level.levelXp / level.nextLevelXp : 0}
        accessibilityLabel={text.levelA11y(level, totalXp)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: space[3] },
  bleed: { marginHorizontal: -SCREEN_GUTTER, marginTop: -space[4] },
  // The portrait is square and wider than the header is tall: it hangs from the top, so the face stays in view.
  portrait: { position: "absolute", top: 0, left: 0, right: 0 },
  upper: { textTransform: "uppercase" },
  badge: { flexDirection: "row", alignItems: "center", gap: space[2] },
  badgeText: { textTransform: "uppercase", flexShrink: 1 },
});
