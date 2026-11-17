import { StyleSheet, View } from "react-native";
import type { LevelTier } from "@/engine/xp";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { colors, JOURNEY_MARKER_SIZE, PROFILE_AVATAR_RING } from "@/ui/tokens";
import { characterAvatar } from "../illustrations/scenes";

export interface JourneyMarkerProps {
  tier: LevelTier;
}

/** The character's portrait in an orange ring, marking where you are on the journey. */
export function JourneyMarker({ tier }: JourneyMarkerProps) {
  const avatar = characterAvatar(tier);

  return (
    <View style={styles.ring}>
      <CroppedImage source={avatar.source} crop={avatar.crop} size={JOURNEY_MARKER_SIZE} round />
    </View>
  );
}

const RING_SIDE = JOURNEY_MARKER_SIZE + 2 * PROFILE_AVATAR_RING;

const styles = StyleSheet.create({
  ring: {
    width: RING_SIDE,
    height: RING_SIDE,
    borderRadius: RING_SIDE / 2,
    borderWidth: PROFILE_AVATAR_RING,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
